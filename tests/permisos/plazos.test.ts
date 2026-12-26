import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { completarPlazo, guardarPlazo, listarPlazos } from "@/features/plazos/datos";
import type { Database } from "@/lib/supabase/tipos";
import { clienteSinSesion, DESPACHO_B, entrar } from "./sesion";

const marca = `prueba${Date.now()}`;
const nuevoId = () => crypto.randomUUID();
// El expediente de Carmen, de `npm run datos-demo`.
const base = {
  expediente_id: "e0000000-0000-4000-8000-000000000005",
  titulo: marca,
  fecha: "2051-06-02",
};

describe("plazos", () => {
  let a: SupabaseClient<Database>;
  let b: SupabaseClient<Database>;
  const id = nuevoId();

  beforeAll(async () => {
    [a, b] = await Promise.all([entrar("demo@example.com"), entrar("otro@example.com")]);
    expect(await guardarPlazo(a, { ...base, id, hora: "10:00" }, { nuevo: true })).toMatchObject({
      ok: true,
    });
  });

  afterAll(async () => {
    const admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SECRET_KEY!,
      { auth: { persistSession: false } },
    );
    const { error } = await admin.from("plazos").delete().like("titulo", `${marca}%`);
    expect(error).toBeNull();
  });

  const propios = async (hechos = false) =>
    (await listarPlazos(a, { expedienteId: base.expediente_id, hechos })).plazos.filter(
      ({ titulo }) => titulo.startsWith(marca),
    );

  it("se ordenan por fecha y hora, y los que no tienen hora van al final del día", async () => {
    await guardarPlazo(a, { ...base, id: nuevoId(), titulo: `${marca} sin hora` }, { nuevo: true });
    await guardarPlazo(
      a,
      { ...base, id: nuevoId(), titulo: `${marca} antes`, fecha: "2051-06-01" },
      { nuevo: true },
    );
    expect((await propios()).map(({ titulo }) => titulo)).toEqual([
      `${marca} antes`,
      marca,
      `${marca} sin hora`,
    ]);
  });

  it("al completarlo queda quién y cuándo, y se puede deshacer", async () => {
    await completarPlazo(a, id);
    const { data } = await a.from("plazos").select("hecho_en, hecho_por").eq("id", id).single();
    const { data: usuario } = await a.auth.getUser();
    expect(data?.hecho_por).toBe(usuario.user?.id);
    expect(data?.hecho_en).not.toBeNull();
    expect((await propios(true)).map((plazo) => plazo.id)).toEqual([id]);

    await completarPlazo(a, id, false);
    expect((await propios(true)).length).toBe(0);
    expect((await propios()).map((plazo) => plazo.id)).toContain(id);
  });

  it("enviar dos veces el mismo formulario crea uno solo", async () => {
    const datos = { ...base, id: nuevoId(), titulo: `${marca} doble` };
    const resultados = await Promise.all([
      guardarPlazo(a, datos, { nuevo: true }),
      guardarPlazo(a, datos, { nuevo: true }),
    ]);
    expect(resultados.every(({ ok }) => ok)).toBe(true);
    expect((await propios()).filter(({ titulo }) => titulo === datos.titulo)).toHaveLength(1);
  });

  it("dice qué dato falta o está mal", async () => {
    const resultado = await guardarPlazo(
      a,
      { id: nuevoId(), expediente_id: "", titulo: " ", fecha: "", hora: "25:00" },
      { nuevo: true },
    );
    expect(resultado).toEqual({
      ok: false,
      errores: {
        expediente_id: "Elige el expediente.",
        titulo: "Escribe qué hay que hacer.",
        fecha: "Pon una fecha correcta.",
        hora: "La hora no es correcta.",
      },
    });
  });

  it("otro despacho ni los ve, ni los cambia, ni los crea en este", async () => {
    const { data } = await b.from("plazos").select("id").eq("id", id);
    expect(data).toEqual([]);
    await expect(completarPlazo(b, id)).rejects.toThrow();
    expect(await guardarPlazo(b, { ...base, id, titulo: marca }, { nuevo: false })).toEqual({
      ok: false,
      errores: { general: "Este plazo ya no existe." },
    });
    expect(await guardarPlazo(b, { ...base, id: nuevoId() }, { nuevo: true })).toEqual({
      ok: false,
      errores: { expediente_id: "Elige el expediente." },
    });
  });

  it("nadie los borra, los cambia de despacho ni falsea quién los hizo", async () => {
    expect((await a.from("plazos").delete().eq("id", id)).error).not.toBeNull();
    for (const cambio of [
      { despacho_id: DESPACHO_B },
      { expediente_id: "e0000000-0000-4000-8000-000000000001" },
      { hecho_en: "2020-01-01" },
    ]) {
      expect((await a.from("plazos").update(cambio).eq("id", id)).error).not.toBeNull();
    }
    expect((await clienteSinSesion().from("plazos").select("id")).error).not.toBeNull();
  });
});
