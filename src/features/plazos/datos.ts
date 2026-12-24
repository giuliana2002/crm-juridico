import type { SupabaseClient } from "@supabase/supabase-js";
import { explicarFallo } from "@/lib/supabase/fallo";
import type { Database } from "@/lib/supabase/tipos";
import { erroresPorCampo } from "@/lib/validacion";
import { esquemaPlazo, type DatosPlazo, type ErroresPlazo } from "./validacion";

type Supabase = SupabaseClient<Database>;

/** El `id` lo pone el formulario para que enviarlo dos veces no duplique. */
export async function guardarPlazo(
  supabase: Supabase,
  datos: DatosPlazo,
  { nuevo }: { nuevo: boolean },
): Promise<{ ok: true; expedienteId: string } | { ok: false; errores: ErroresPlazo }> {
  const revision = esquemaPlazo.safeParse(datos);
  if (!revision.success) return { ok: false, errores: erroresPorCampo(revision.error) };

  const { id, expediente_id, ...campos } = revision.data;
  if (nuevo) {
    const { error } = await supabase.from("plazos").insert({ id, expediente_id, ...campos });
    if (error?.code === "23503") {
      return { ok: false, errores: { expediente_id: "Elige el expediente." } };
    }
    if (error && error.code !== "23505") return noGuardado(supabase, error.code);
    return { ok: true, expedienteId: expediente_id };
  }
  const { data, error } = await supabase
    .from("plazos")
    .update(campos)
    .eq("id", id)
    .select("expediente_id")
    .maybeSingle();
  if (error) return noGuardado(supabase, error.code);
  if (!data) return { ok: false, errores: { general: "Este plazo ya no existe." } };
  return { ok: true, expedienteId: data.expediente_id };
}

async function noGuardado(supabase: Supabase, codigo: string) {
  console.error("Error al guardar un plazo", codigo);
  return {
    ok: false as const,
    errores: { general: await explicarFallo(supabase) },
  };
}

export async function completarPlazo(supabase: Supabase, id: string, hecho = true) {
  const { data, error } = await supabase.from("plazos").update({ hecho }).eq("id", id).select("id");
  if (error || data.length === 0) {
    throw new Error("No se ha podido cambiar el plazo.", { cause: error });
  }
}

/** Los pendientes, del más urgente al más lejano. Los hechos, del último al primero. */
export async function listarPlazos(
  supabase: Supabase,
  { expedienteId, hechos = false, limite = 200 }: {
    expedienteId?: string;
    hechos?: boolean;
    limite?: number;
  } = {},
) {
  let consulta = supabase
    .from("plazos")
    .select(
      "id, tipo, titulo, fecha, hora, hecho, hecho_en, expedientes (id, titulo, clientes (nombre))",
      { count: "exact" },
    )
    .eq("hecho", hechos);
  if (expedienteId) consulta = consulta.eq("expediente_id", expedienteId);
  consulta = hechos
    ? consulta.order("hecho_en", { ascending: false })
    : consulta.order("fecha").order("hora", { nullsFirst: false }).order("creado_en");

  const { data, count, error } = await consulta.limit(limite);
  if (error) throw new Error("No se han podido leer los plazos.", { cause: error });
  return { plazos: data, total: count ?? 0 };
}

export type Plazo = Awaited<ReturnType<typeof listarPlazos>>["plazos"][number];
