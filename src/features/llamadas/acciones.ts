"use server";

import { revalidatePath } from "next/cache";
import { hoy } from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { registrarLlamada, type DatosLlamada, type ErroresLlamada } from "./datos";

export type EstadoLlamada = { errores: ErroresLlamada } | { guardada: string } | null;

export async function apuntarLlamada(
  _anterior: EstadoLlamada,
  formulario: FormData,
): Promise<EstadoLlamada> {
  const datos = Object.fromEntries(formulario) as unknown as DatosLlamada;
  const resultado = await registrarLlamada(await crearClienteServidor(), datos, hoy());
  if (!resultado.ok) return { errores: resultado.errores };

  revalidatePath("/", "layout");
  return { guardada: datos.id };
}
