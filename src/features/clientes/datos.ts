import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { terminosBusqueda } from "@/lib/busqueda";
import { explicarFallo } from "@/lib/supabase/fallo";
import type { Database } from "@/lib/supabase/tipos";
import { leerTodas } from "@/lib/supabase/todas";
import { erroresPorCampo } from "@/lib/validacion";
import { esquemaCliente, type CampoCliente, type DatosCliente } from "./validacion";

type Supabase = SupabaseClient<Database>;

export type ErroresCliente = Partial<Record<CampoCliente | "general", string>>;
export type ResultadoCliente =
  | { ok: true; id: string }
  | { ok: false; errores: ErroresCliente };

const RESUMEN = "id, nombre, tipo, estado, nif, email, telefono";
export const CLIENTES_POR_PAGINA = 50;

/**
 * El `id` de un cliente nuevo lo pone el formulario al abrirse. Así, si se envía dos veces,
 * la segunda choca con la primera y no se crea otra ficha.
 */
export async function guardarCliente(
  supabase: Supabase,
  datos: DatosCliente,
  { nuevo }: { nuevo: boolean },
): Promise<ResultadoCliente> {
  const revision = esquemaCliente.safeParse(datos);
  if (!revision.success) return { ok: false, errores: erroresPorCampo(revision.error) };

  const { id, ...campos } = revision.data;
  const { data, error } = nuevo
    ? await supabase.from("clientes").insert({ id, ...campos }).select("id")
    : await supabase.from("clientes").update(campos).eq("id", id).select("id");

  if (error?.code === "23505") {
    if (error.message.includes("clientes_nif_unico")) {
      return { ok: false, errores: { nif: "Ya existe un cliente con este NIF." } };
    }
    if (nuevo && (await obtenerCliente(supabase, id))) return { ok: true, id };
  }
  if (error) {
    console.error("Error al guardar un cliente", error.code);
    return { ok: false, errores: { general: await explicarFallo(supabase) } };
  }
  if (data.length === 0) return { ok: false, errores: { general: "Este cliente ya no existe." } };
  return { ok: true, id };
}

export async function obtenerCliente(supabase: Supabase, id: string) {
  if (!z.uuid().safeParse(id).success) return null;
  const { data, error } = await supabase
    .from("clientes")
    .select(
      `${RESUMEN}, direccion, notas, origen, consentimiento_en, conflicto_revisado_en, creado_en, nacido_en, contacto, horario`,
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("No se ha podido leer el cliente.", { cause: error });
  return data;
}

export async function buscarClientes(supabase: Supabase, texto = "", pagina = 0) {
  let consulta = supabase.from("clientes").select(RESUMEN, { count: "exact" });
  for (const termino of terminosBusqueda(texto)) {
    consulta = consulta.ilike("busqueda", `%${termino.replace(/[\\%_]/g, "\\$&")}%`);
  }

  const desde = pagina * CLIENTES_POR_PAGINA;
  const { data, count, error } = await consulta
    .order("nombre")
    .order("id")
    .range(desde, desde + CLIENTES_POR_PAGINA - 1);
  if (error) throw new Error("No se han podido buscar los clientes.", { cause: error });
  return { clientes: data, total: count ?? 0 };
}

/** Nombre de cada cliente por su `id`, para elegir uno al abrir un expediente. */
export async function nombresClientes(supabase: Supabase): Promise<Record<string, string>> {
  const { data, error } = await leerTodas((desde, hasta) =>
    supabase.from("clientes").select("id, nombre").order("nombre").order("id").range(desde, hasta),
  );
  if (error) throw new Error("No se han podido leer los clientes.", { cause: error });
  return Object.fromEntries(data.map(({ id, nombre }) => [id, nombre]));
}

export type ResumenCliente = Awaited<ReturnType<typeof buscarClientes>>["clientes"][number];
export type FichaCliente = NonNullable<Awaited<ReturnType<typeof obtenerCliente>>>;
