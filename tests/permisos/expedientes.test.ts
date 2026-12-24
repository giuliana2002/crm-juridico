import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { guardarCliente } from "@/features/clientes/datos";
import {
  guardarExpediente,
  listarActuaciones,
  listarExpedientes,
  obtenerExpediente,
  registrarActuacion,
} from "@/features/expedientes/datos";
import type { Database } from "@/lib/supabase/tipos";
import { DESPACHO_B, entrar } from "./sesion";

const marca = `prueba${Date.now()}`;
const nuevoId = () => crypto.randomUUID();
const clienteA = nuevoId();
const clienteB = nuevoId();
// Un año que no usa nadie más, para poder comprobar la numeración.
const base = { cliente_id: clienteA, titulo: marca, materia: "laboral", abierto_en: "2051-06-01" } as const;

describe("expedientes", () => {
  let a: SupabaseClient<Database>;
  let b: SupabaseClient<Database>;
  const id = nuevoId();

  beforeAll(async () => {
    [a, b] = await Promise.all([entrar("demo@example.com"), entrar("otro@example.com")]);
    await guardarCliente(a, { id: clienteA, nombre: marca }, { nuevo: true });
    await guardarCliente(b, { id: clienteB, nombre: marca }, { nuevo: true });
    expect(await guardarExpediente(a, { ...base, id }, { nuevo: true })).toEqual({ ok: true, id });
  });

  afterAll(async () => {
    const admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SECRET_KEY!,
      { auth: { persistSession: false } },
    );
    const { data } = await admin.from("expedientes").select("id").eq("titulo", marca);
    const ids = (data ?? []).map((expediente) => expediente.id);
    await admin.from("actuaciones").delete().in("expediente_id", ids);
    await admin.from("expedientes").delete().in("id", ids);
    const { error } = await admin.from("clientes").delete().eq("nombre", marca);
    expect(error).toBeNull();
  });

  it("los creados a la vez reciben referencias distintas y seguidas", async () => {
    const ids = Array.from({ length: 5 }, nuevoId);
    await Promise.all(
      ids.map((otro) => guardarExpediente(a, { ...base, id: otro }, { nuevo: true })),
    );
    const { data } = await a.from("expedientes").select("referencia").in("id", [id, ...ids]);
    expect(data?.map((expediente) => expediente.referencia).sort()).toEqual(
      ["0001", "0002", "0003", "0004", "0005", "0006"].map((numero) => `2051/${numero}`),
    );
  });

  it("enviar dos veces el mismo formulario crea uno solo", async () => {
    const datos = { ...base, id: nuevoId() };
    const resultados = await Promise.all([
      guardarExpediente(a, datos, { nuevo: true }),
      guardarExpediente(a, datos, { nuevo: true }),
    ]);
    expect(resultados).toEqual([{ ok: true, id: datos.id }, { ok: true, id: datos.id }]);
  });

  it("no admite un cliente de otro despacho", async () => {
    const datos = { ...base, id: nuevoId(), cliente_id: clienteB };
    expect(await guardarExpediente(a, datos, { nuevo: true })).toEqual({
      ok: false,
      errores: { cliente_id: "Elige un cliente." },
    });
  });

  it("la lista enseña la última actuación, y el cambio de fase queda apuntado", async () => {
    const llamada = {
      id: nuevoId(),
      expediente_id: id,
      tipo: "llamada",
      texto: "Pregunta por el juicio",
      fecha: "2051-06-02",
    } as const;
    await registrarActuacion(a, { ...llamada, id: nuevoId(), texto: "Más antigua", fecha: "2051-06-01" });
    await Promise.all([registrarActuacion(a, llamada), registrarActuacion(a, llamada)]);
    const { expedientes } = await listarExpedientes(a, { clienteId: clienteA });
    expect(expedientes[0]).toMatchObject({ id, ultima: { texto: "Pregunta por el juicio" } });

    await guardarExpediente(a, { ...base, id, fase: "juicio" }, { nuevo: false });
    const actividad = await listarActuaciones(a, id);
    expect(actividad.map(({ texto }) => texto).sort()).toEqual([
      "Más antigua",
      "Pasa a Juicio",
      "Pregunta por el juicio",
    ]);
    expect(actividad[0].perfiles?.nombre).toBe("Lucía Robledo");
  });

  it("se filtra por estado", async () => {
    const cerrado = nuevoId();
    await guardarExpediente(a, { ...base, id: cerrado, estado: "cerrado" }, { nuevo: true });
    const abiertos = await listarExpedientes(a, { clienteId: clienteA, estado: "abierto" });
    expect(abiertos.expedientes.map((expediente) => expediente.id)).not.toContain(cerrado);
    const cerrados = await listarExpedientes(a, { clienteId: clienteA, estado: "cerrado" });
    expect(cerrados.expedientes.map((expediente) => expediente.id)).toEqual([cerrado]);
  });

  it("otro despacho no lo ve, no lo edita y no puede apuntar nada en él", async () => {
    expect(await obtenerExpediente(b, id)).toBeNull();
    expect(await listarActuaciones(b, id)).toEqual([]);
    expect((await guardarExpediente(b, { ...base, id }, { nuevo: false })).ok).toBe(false);
    const nota = { id: nuevoId(), expediente_id: id, tipo: "nota", texto: "x", fecha: "2051-06-01" } as const;
    expect((await registrarActuacion(b, nota)).ok).toBe(false);
    const forzada = await b.from("actuaciones").insert({ ...nota, despacho_id: DESPACHO_B });
    expect(forzada.error?.code).toBe("23503");
  });

  it("la actividad no se borra ni se cambia, y la referencia tampoco", async () => {
    expect((await a.from("actuaciones").delete().eq("expediente_id", id)).error?.code).toBe("42501");
    expect(
      (await a.from("actuaciones").update({ texto: "x" }).eq("expediente_id", id)).error?.code,
    ).toBe("42501");
    expect(
      (await a.from("expedientes").update({ referencia: "1/1" }).eq("id", id)).error?.code,
    ).toBe("42501");
  });
});
