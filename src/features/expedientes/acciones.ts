"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { guardarExpediente, registrarActuacion } from "./datos";
import {
  FASES,
  type DatosActuacion,
  type DatosExpediente,
  type ErroresActuacion,
  type ErroresExpediente,
  type Fase,
} from "./validacion";

export type EstadoExpediente = { errores: ErroresExpediente } | null;
export type EstadoActuacion = { errores?: ErroresActuacion; siguiente?: string } | null;

export async function guardar(
  nuevo: boolean,
  _anterior: EstadoExpediente,
  formulario: FormData,
): Promise<EstadoExpediente> {
  // Los datos se comprueban en `guardarExpediente`; el despacho, en la base de datos.
  const datos = Object.fromEntries(formulario) as unknown as DatosExpediente;
  const resultado = await guardarExpediente(await crearClienteServidor(), datos, { nuevo });
  if (!resultado.ok) return { errores: resultado.errores };

  revalidatePath("/", "layout");
  redirect(`/expedientes/${resultado.id}`);
}

export async function cambiarFase(id: string, fase: Fase) {
  if (!Object.hasOwn(FASES, fase)) return;
  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("expedientes").update({ fase }).eq("id", id);
  if (error) throw new Error("No se ha podido cambiar la fase.", { cause: error });
  revalidatePath("/", "layout");
}

export async function apuntar(
  _anterior: EstadoActuacion,
  formulario: FormData,
): Promise<EstadoActuacion> {
  const datos = Object.fromEntries(formulario) as unknown as DatosActuacion;
  const resultado = await registrarActuacion(await crearClienteServidor(), datos);
  if (!resultado.ok) return { errores: resultado.errores };

  revalidatePath("/", "layout");
  // Identificador para la siguiente anotación; al cambiar, el formulario se vacía.
  return { siguiente: crypto.randomUUID() };
}
