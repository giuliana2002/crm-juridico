import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buscarClientes, guardarCliente, obtenerCliente } from "@/features/clientes/datos";
import type { Database } from "@/lib/supabase/tipos";
import { DESPACHO_B, entrar } from "./sesion";

// Con letra final: otro archivo puede empezar en el mismo milisegundo.
const marca = `prueba${Date.now()}c`;
const nombre = `García Peña ${marca}`;
const nuevoId = () => crypto.randomUUID();

describe("clientes", () => {
  let a: SupabaseClient<Database>;
  let b: SupabaseClient<Database>;
  const id = nuevoId();

  beforeAll(async () => {
    [a, b] = await Promise.all([entrar("demo@example.com"), entrar("otro@example.com")]);
    const guardado = await guardarCliente(
      a,
      { id, nombre, nif: "87654321-x", telefono: "+34 612 34 56 78", email: `${marca}@example.com` },
      { nuevo: true },
    );
    expect(guardado).toEqual({ ok: true, id });
  });

  afterAll(async () => {
    const admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SECRET_KEY!,
      { auth: { persistSession: false } },
    );
    const { error } = await admin.from("clientes").delete().like("nombre", `%${marca}%`);
    expect(error).toBeNull();
  });

  it.each(["garcia pena", "PEÑA garcía", "87654321x", "87.654.321-X", "612345678", "+34 612 345 678"])(
    "se encuentra buscando «%s»",
    async (texto) => {
      const { clientes } = await buscarClientes(a, texto);
      expect(clientes.map((cliente) => cliente.id)).toContain(id);
    },
  );

  it("los signos especiales se buscan tal cual", async () => {
    expect((await buscarClientes(a, `${marca} %`)).total).toBe(0);
    expect((await buscarClientes(a, `${marca} _`)).total).toBe(0);
  });

  it("enviar dos veces el mismo formulario crea una sola ficha", async () => {
    const datos = { id: nuevoId(), nombre: `Doble ${marca}` };
    const resultados = await Promise.all([
      guardarCliente(a, datos, { nuevo: true }),
      guardarCliente(a, datos, { nuevo: true }),
    ]);
    expect(resultados).toEqual([{ ok: true, id: datos.id }, { ok: true, id: datos.id }]);
    expect((await buscarClientes(a, `doble ${marca}`)).total).toBe(1);
  });

  it("no repite un NIF en el despacho, pero otro despacho sí puede tenerlo", async () => {
    const datos = { nombre: `Repetido ${marca}`, nif: "87654321X" };
    expect(await guardarCliente(a, { ...datos, id: nuevoId() }, { nuevo: true })).toEqual({
      ok: false,
      errores: { nif: "Ya existe un cliente con este NIF." },
    });
    expect((await guardarCliente(b, { ...datos, id: nuevoId() }, { nuevo: true })).ok).toBe(true);
  });

  it("señala cada campo incorrecto", async () => {
    const datos = { id: nuevoId(), nombre: " ", nif: "12345678A", email: "sin-arroba", telefono: "12", consentimiento_en: "2026-02-30" };
    const resultado = await guardarCliente(a, datos, { nuevo: true });
    expect(resultado.ok ? [] : Object.keys(resultado.errores).sort()).toEqual([
      "consentimiento_en",
      "email",
      "nif",
      "nombre",
      "telefono",
    ]);
  });

  it("una dirección inventada no encuentra ningún cliente", async () => {
    expect(await obtenerCliente(a, "no-es-un-id")).toBeNull();
    expect(await obtenerCliente(a, nuevoId())).toBeNull();
  });

  it("al editar se cambian los datos y se pueden vaciar", async () => {
    const editado = { id, nombre: `${nombre} Ruiz`, nif: "87654321X", telefono: "" };
    expect(await guardarCliente(a, editado, { nuevo: false })).toEqual({ ok: true, id });
    expect(await obtenerCliente(a, id)).toMatchObject({ nombre: `${nombre} Ruiz`, telefono: null });
  });

  it("otro despacho no lo ve, no lo edita y no puede quedárselo", async () => {
    expect(await obtenerCliente(b, id)).toBeNull();
    expect((await buscarClientes(b, "87654321X")).clientes.map((c) => c.id)).not.toContain(id);
    expect(await guardarCliente(b, { id, nombre: "Robado" }, { nuevo: false })).toEqual({
      ok: false,
      errores: { general: "Este cliente ya no existe." },
    });
    expect((await guardarCliente(b, { id, nombre: "Robado" }, { nuevo: true })).ok).toBe(false);

    const mover = await a.from("clientes").update({ despacho_id: DESPACHO_B }).eq("id", id);
    expect(mover.error?.code).toBe("42501");
    const borrar = await a.from("clientes").delete().eq("id", id);
    expect(borrar.error?.code).toBe("42501");
  });
});
