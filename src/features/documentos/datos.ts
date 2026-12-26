import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { normalizarBusqueda } from "@/lib/busqueda";
import { explicarFallo } from "@/lib/supabase/fallo";
import type { Database } from "@/lib/supabase/tipos";
import { errorArchivo, limpiarNombre } from "./archivo";

type Supabase = SupabaseClient<Database>;

export const ALMACEN = "documentos";
export const DOCUMENTOS_POR_PAGINA = 60;
const CADUCA_EN_SEGUNDOS = 5 * 60;
const NO_SUBIDO = "No se ha podido subir. Vuelve a probar.";

const esquemaSubida = z.object({
  clienteId: z.uuid(),
  expedienteId: z.uuid().nullable(),
  nombre: z.string().max(1000),
  tamano: z.number().int(),
});
export type DatosSubida = z.infer<typeof esquemaSubida>;
export type Subida = { ok: true; id: string; url: string } | { ok: false; error: string };

export type Documento = {
  id: string;
  nombre: string;
  tamano: number;
  creado_en: string;
  ruta: string;
  cliente_id: string;
  cliente: string;
  expediente_id: string | null;
  expediente: string | null;
};
const COLUMNAS =
  "id, nombre, tamano, creado_en, ruta, cliente_id, cliente, expediente_id, expediente";

/** Anuncia un archivo y devuelve la dirección a la que el navegador lo sube directamente. */
export async function prepararSubida(supabase: Supabase, datos: DatosSubida): Promise<Subida> {
  const revision = esquemaSubida.safeParse(datos);
  if (!revision.success) return { ok: false, error: NO_SUBIDO };
  const { clienteId, expedienteId, nombre, tamano } = revision.data;
  const error = errorArchivo({ size: tamano });
  if (error) return { ok: false, error };

  const { data: documento, error: errorAlta } = await supabase
    .from("documentos")
    .insert({
      cliente_id: clienteId,
      expediente_id: expedienteId,
      nombre: limpiarNombre(nombre),
      tamano,
    })
    .select("id, ruta")
    .single();
  if (errorAlta) {
    console.error("Error al anunciar un documento", errorAlta.code);
    return { ok: false, error: await explicarFallo(supabase, NO_SUBIDO) };
  }

  const { data, error: errorEnlace } = await supabase.storage
    .from(ALMACEN)
    .createSignedUploadUrl(documento.ruta);
  if (errorEnlace) {
    console.error("Error al preparar una subida", errorEnlace.message);
    return { ok: false, error: NO_SUBIDO };
  }
  return { ok: true, id: documento.id, url: data.signedUrl };
}

/** Hasta que no se confirma, el documento no aparece en ningún listado. */
export async function confirmarSubida(supabase: Supabase, id: string): Promise<boolean> {
  if (!z.uuid().safeParse(id).success) return false;
  const { data, error } = await supabase
    .from("documentos")
    .update({ estado: "listo" })
    .eq("id", id)
    .select("id");
  if (error) console.error("Error al confirmar una subida", error.code);
  return !error && data.length === 1;
}

export async function obtenerDocumento(supabase: Supabase, id: string): Promise<Documento | null> {
  if (!z.uuid().safeParse(id).success) return null;
  const { data, error } = await supabase
    .from("documentos_listos")
    .select(COLUMNAS)
    .eq("id", id)
    .maybeSingle()
    .overrideTypes<Documento, { merge: false }>();
  if (error) throw new Error("No se ha podido leer el documento.", { cause: error });
  return data;
}

/** Enlace al archivo, válido 5 minutos. Con `descargar` se guarda con su nombre original. */
export async function obtenerEnlace(
  supabase: Supabase,
  id: string,
  { descargar = false } = {},
): Promise<string | null> {
  const documento = await obtenerDocumento(supabase, id);
  if (!documento) return null;
  const { data, error } = await supabase.storage
    .from(ALMACEN)
    .createSignedUrl(documento.ruta, CADUCA_EN_SEGUNDOS);
  if (error) throw new Error("No se ha podido abrir el archivo.", { cause: error });

  const enlace = new URL(data.signedUrl);
  // Se añade aquí para que nombres con «#» o «&» lleguen enteros.
  if (descargar) enlace.searchParams.set("download", documento.nombre);
  return enlace.toString();
}

/** Busca por nombre del archivo, cliente o expediente. Los más recientes, primero. */
export async function buscarDocumentos(
  supabase: Supabase,
  {
    texto = "",
    clienteId,
    expedienteId,
    pagina = 0,
  }: { texto?: string; clienteId?: string; expedienteId?: string; pagina?: number } = {},
): Promise<{ documentos: Documento[]; total: number }> {
  let consulta = supabase.from("documentos_listos").select(COLUMNAS, { count: "exact" });
  for (const termino of normalizarBusqueda(texto).split(" ").filter(Boolean)) {
    consulta = consulta.ilike("busqueda", `%${termino.replace(/[\\%_]/g, "\\$&")}%`);
  }
  if (clienteId) consulta = consulta.eq("cliente_id", clienteId);
  if (expedienteId) consulta = consulta.eq("expediente_id", expedienteId);

  const desde = pagina * DOCUMENTOS_POR_PAGINA;
  const { data, count, error } = await consulta
    .order("creado_en", { ascending: false })
    .order("id")
    .range(desde, desde + DOCUMENTOS_POR_PAGINA - 1)
    .overrideTypes<Documento[], { merge: false }>();
  if (error) throw new Error("No se han podido buscar los documentos.", { cause: error });
  return { documentos: data, total: count ?? 0 };
}
