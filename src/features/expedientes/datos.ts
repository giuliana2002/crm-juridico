import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { explicarFallo } from "@/lib/supabase/fallo";
import type { Database } from "@/lib/supabase/tipos";
import { leerTodas } from "@/lib/supabase/todas";
import type { Orden } from "@/features/personalizar/opciones";
import { erroresPorCampo } from "@/lib/validacion";
import {
  esquemaActuacion,
  esquemaExpediente,
  type DatosActuacion,
  type DatosExpediente,
  type ErroresActuacion,
  type ErroresExpediente,
  type Estado,
} from "./validacion";

type Supabase = SupabaseClient<Database>;
type Resultado<Errores> = { ok: true; id: string } | { ok: false; errores: Errores };

export const EXPEDIENTES_POR_PAGINA = 50;

/** Como en los clientes, el `id` lo pone el formulario para que enviarlo dos veces no duplique. */
export async function guardarExpediente(
  supabase: Supabase,
  datos: DatosExpediente,
  { nuevo }: { nuevo: boolean },
): Promise<Resultado<ErroresExpediente>> {
  const revision = esquemaExpediente.safeParse(datos);
  if (!revision.success) return { ok: false, errores: erroresPorCampo(revision.error) };

  const { id, cliente_id, ...campos } = revision.data;
  const { data, error } = nuevo
    ? await supabase.from("expedientes").insert({ id, cliente_id, ...campos }).select("id")
    : await supabase.from("expedientes").update(campos).eq("id", id).select("id");

  if (error?.code === "23505" && nuevo && (await obtenerExpediente(supabase, id))) {
    return { ok: true, id };
  }
  if (error?.code === "23503") return { ok: false, errores: { cliente_id: "Elige un cliente." } };
  if (error) {
    console.error("Error al guardar un expediente", error.code);
    return { ok: false, errores: { general: await explicarFallo(supabase) } };
  }
  if (data.length === 0) return { ok: false, errores: { general: "Este expediente ya no existe." } };
  return { ok: true, id };
}

export async function registrarActuacion(
  supabase: Supabase,
  datos: DatosActuacion,
): Promise<Resultado<ErroresActuacion>> {
  const revision = esquemaActuacion.safeParse(datos);
  if (!revision.success) return { ok: false, errores: erroresPorCampo(revision.error) };

  const { error } = await supabase.from("actuaciones").insert(revision.data);
  // 23505: el mismo formulario ya se había enviado.
  if (error && error.code !== "23505") {
    console.error("Error al apuntar una actuación", error.code);
    return { ok: false, errores: { general: await explicarFallo(supabase) } };
  }
  return { ok: true, id: revision.data.id };
}

export async function obtenerExpediente(supabase: Supabase, id: string) {
  if (!z.uuid().safeParse(id).success) return null;
  const { data, error } = await supabase
    .from("expedientes")
    .select("*, clientes (id, nombre, telefono)")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("No se ha podido leer el expediente.", { cause: error });
  return data;
}

export async function listarActuaciones(supabase: Supabase, expedienteId: string, limite = 200) {
  const { data, error } = await supabase
    .from("actuaciones")
    .select("id, tipo, texto, fecha, perfiles (nombre)")
    .eq("expediente_id", expedienteId)
    .order("fecha", { ascending: false })
    .order("creado_en", { ascending: false })
    .limit(limite);
  if (error) throw new Error("No se ha podido leer la actividad.", { cause: error });
  return data;
}

/** Sin `estado` devuelve todos. Cada expediente trae su última actuación y su próximo plazo. */
export async function listarExpedientes(
  supabase: Supabase,
  {
    estado,
    clienteId,
    pagina = 0,
    orden = "movimiento",
  }: { estado?: Estado; clienteId?: string; pagina?: number; orden?: Orden },
) {
  let consulta = supabase
    .from("expedientes")
    .select(
      "id, referencia, titulo, materia, fase, estado, clientes (id, nombre, telefono), actuaciones (texto, fecha), plazos (titulo, fecha, hora)",
      { count: "exact" },
    );
  consulta = consulta.eq("plazos.hecho", false);
  if (estado) consulta = consulta.eq("estado", estado);
  if (clienteId) consulta = consulta.eq("cliente_id", clienteId);
  if (orden === "materia") consulta = consulta.order("materia");
  if (orden === "plazo") consulta = consulta.order("proximo_plazo", { nullsFirst: false });

  const desde = pagina * EXPEDIENTES_POR_PAGINA;
  const { data, count, error } = await consulta
    .order("actualizado_en", { ascending: false })
    .order("id")
    .order("fecha", { referencedTable: "actuaciones", ascending: false })
    .order("creado_en", { referencedTable: "actuaciones", ascending: false })
    .limit(1, { referencedTable: "actuaciones" })
    .order("fecha", { referencedTable: "plazos" })
    .order("hora", { referencedTable: "plazos", nullsFirst: false })
    .limit(1, { referencedTable: "plazos" })
    .range(desde, desde + EXPEDIENTES_POR_PAGINA - 1);
  if (error) throw new Error("No se han podido leer los expedientes.", { cause: error });

  const expedientes = data.map(({ actuaciones, plazos, ...expediente }) => ({
    ...expediente,
    ultima: actuaciones.at(0) ?? null,
    proximo: plazos.at(0) ?? null,
  }));
  return { expedientes, total: count ?? 0 };
}

/** Expedientes abiertos, para elegir uno en un formulario. */
export async function listarOpciones(supabase: Supabase) {
  const { data, error } = await leerTodas((desde, hasta) =>
    supabase
      .from("expedientes")
      .select("id, titulo, referencia")
      .eq("estado", "abierto")
      .order("titulo")
      .order("id")
      .range(desde, hasta),
  );
  if (error) throw new Error("No se han podido leer los expedientes.", { cause: error });
  return data;
}

export type FichaExpediente = NonNullable<Awaited<ReturnType<typeof obtenerExpediente>>>;
export type ResumenExpediente = Awaited<ReturnType<typeof listarExpedientes>>["expedientes"][number];
