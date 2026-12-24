"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { completarPlazo, guardarPlazo } from "./datos";
import type { DatosPlazo, ErroresPlazo } from "./validacion";

export type EstadoFormulario = { errores?: ErroresPlazo; siguiente?: string } | null;

export async function guardar(
  nuevo: boolean,
  _anterior: EstadoFormulario,
  formulario: FormData,
): Promise<EstadoFormulario> {
  const datos = Object.fromEntries(formulario) as unknown as DatosPlazo;
  const resultado = await guardarPlazo(await crearClienteServidor(), datos, { nuevo });
  if (!resultado.ok) return { errores: resultado.errores };

  revalidatePath("/", "layout");
  if (!nuevo) redirect(`/expedientes/${resultado.expedienteId}?parte=plazos`);
  // Identificador para el siguiente plazo; al cambiar, el formulario se vacía.
  return { siguiente: crypto.randomUUID() };
}

export async function marcar(id: string, hecho: boolean) {
  await completarPlazo(await crearClienteServidor(), id, hecho);
  revalidatePath("/", "layout");
}
