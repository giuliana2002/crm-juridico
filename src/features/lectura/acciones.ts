"use server";

import { revalidatePath } from "next/cache";
import { obtenerDocumento } from "@/features/documentos/datos";
import { registrarActuacion } from "@/features/expedientes/datos";
import { hoy } from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { idPropuesta, leerDocumento } from "./lectura";

/** Apunta el resumen en la actividad del expediente. */
export async function guardarResumen(documentoId: string) {
  const supabase = await crearClienteServidor();
  const documento = await obtenerDocumento(supabase, documentoId);
  const lectura = documento && (await leerDocumento(supabase, documento));
  if (!lectura || !documento.expediente_id) throw new Error("No hay ningún resumen que guardar.");

  const resultado = await registrarActuacion(supabase, {
    id: idPropuesta(documentoId, "resumen"),
    expediente_id: documento.expediente_id,
    tipo: "nota",
    texto: `Resumen de «${documento.nombre}»: ${lectura.resumen}`,
    fecha: hoy(),
  });
  if (!resultado.ok) throw new Error("No se ha podido guardar el resumen.");
  revalidatePath("/", "layout");
}
