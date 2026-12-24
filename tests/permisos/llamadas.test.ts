import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { registrarLlamada } from "@/features/llamadas/datos";
import type { Database } from "@/lib/supabase/tipos";
import { DESPACHO_A, entrar } from "./sesion";

const admin = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);
const cliente = crypto.randomUUID();
const expediente = crypto.randomUUID();
const HOY = "2027-01-15";

const datos = () => ({
  id: crypto.randomUUID(),
  tarea_id: crypto.randomUUID(),
  llamada_expediente: expediente,
  llamada_texto: "Pregunta por el juicio.",
  llamada_tarea: "Mandarle la citación",
  llamada_fecha: "2027-01-20",
  llamada_tipo: "tarea",
});

async function guardado() {
  const [actuaciones, plazos] = await Promise.all([
    admin.from("actuaciones").select("tipo, texto, fecha").eq("expediente_id", expediente),
    admin.from("plazos").select("tipo, titulo, fecha").eq("expediente_id", expediente),
  ]);
  return { actuaciones: actuaciones.data, plazos: plazos.data };
}

describe("apuntar una llamada", () => {
  let a: SupabaseClient<Database>;
  let b: SupabaseClient<Database>;

  beforeAll(async () => {
    [a, b] = await Promise.all([entrar("demo@example.com"), entrar("otro@example.com")]);
    await admin
      .from("clientes")
      .insert({ id: cliente, despacho_id: DESPACHO_A, nombre: "Quien llama" });
    const { error } = await admin.from("expedientes").insert({
      id: expediente,
      despacho_id: DESPACHO_A,
      cliente_id: cliente,
      titulo: "Asunto de la llamada",
      materia: "civil",
      abierto_en: "2056-01-01",
    });
    expect(error).toBeNull();
  });

  beforeEach(async () => {
    await admin.from("plazos").delete().eq("expediente_id", expediente);
    await admin.from("actuaciones").delete().eq("expediente_id", expediente);
  });

  afterAll(async () => {
    await admin.from("plazos").delete().eq("expediente_id", expediente);
    await admin.from("actuaciones").delete().eq("expediente_id", expediente);
    await admin.from("expedientes").delete().eq("id", expediente);
    await admin.from("clientes").delete().eq("id", cliente);
  });

  it("guarda la llamada y la tarea, y enviarlo dos veces no duplica", async () => {
    const llamada = datos();
    expect(await registrarLlamada(a, llamada, HOY)).toEqual({ ok: true });
    expect(await registrarLlamada(a, llamada, HOY)).toEqual({ ok: true });
    expect(await guardado()).toEqual({
      actuaciones: [{ tipo: "llamada", texto: "Pregunta por el juicio.", fecha: HOY }],
      plazos: [{ tipo: "tarea", titulo: "Mandarle la citación", fecha: "2027-01-20" }],
    });
  });

  it("la tarea es opcional", async () => {
    const llamada = { ...datos(), llamada_tarea: "  ", llamada_fecha: "" };
    expect(await registrarLlamada(a, llamada, HOY)).toEqual({ ok: true });
    const { actuaciones, plazos } = await guardado();
    expect(actuaciones).toHaveLength(1);
    expect(plazos).toEqual([]);
  });

  it.each([
    [{ llamada_texto: " " }, "llamada_texto"],
    [{ llamada_fecha: "" }, "llamada_fecha"],
    [{ llamada_tarea: "" }, "llamada_tarea"],
    [{ llamada_expediente: "" }, "llamada_expediente"],
    [{ llamada_tipo: "inventado" }, "general"],
  ])("con %j no guarda nada a medias", async (cambio, campo) => {
    const resultado = await registrarLlamada(a, { ...datos(), ...cambio }, HOY);
    expect(resultado).toEqual({ ok: false, errores: { [campo]: expect.any(String) } });
    expect(await guardado()).toEqual({ actuaciones: [], plazos: [] });
  });

  it("otro despacho no puede apuntar nada en el expediente", async () => {
    expect((await registrarLlamada(b, datos(), HOY)).ok).toBe(false);
    expect(await guardado()).toEqual({ actuaciones: [], plazos: [] });
  });
});
