import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { ALMACEN, type Documento } from "@/features/documentos/datos";
import type { Plazo } from "@/features/plazos/datos";
import type { Database } from "@/lib/supabase/tipos";
import { EJEMPLOS } from "./ejemplos";

export type Propuesta = Pick<Plazo, "tipo" | "titulo"> & { fecha?: string; hora?: string };
export type Lectura = {
  resumen: string;
  partes: { nombre: string; papel: string }[];
  fechas: { fecha: string; que: string; cita: string }[];
  propuestas: Propuesta[];
};

const TAMANO_EJEMPLO = 20 * 1024;

export async function leerDocumento(
  supabase: SupabaseClient<Database>,
  { ruta, tamano }: Pick<Documento, "ruta" | "tamano">,
): Promise<Lectura | null> {
  if (tamano > TAMANO_EJEMPLO) return null;
  const { data, error } = await supabase.storage.from(ALMACEN).download(ruta);
  if (error) throw new Error("No se ha podido leer el archivo.", { cause: error });
  const huella = createHash("sha256")
    .update(Buffer.from(await data.arrayBuffer()))
    .digest("hex");
  return EJEMPLOS[huella] ?? null;
}

export function idPropuesta(documentoId: string, propuesta: string): string {
  const cifras = createHash("sha256").update(`${documentoId}/${propuesta}`).digest("hex");
  return cifras.replace(
    /^(.{8})(.{4}).(.{3}).(.{3})(.{12}).*$/,
    (_, a: string, b: string, c: string, d: string, e: string) => `${a}-${b}-4${c}-8${d}-${e}`,
  );
}
