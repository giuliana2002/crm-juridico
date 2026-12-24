"use server";

import { revalidatePath } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { confirmarSubida, prepararSubida, type DatosSubida, type Subida } from "./datos";

export async function preparar(datos: DatosSubida): Promise<Subida> {
  return prepararSubida(await crearClienteServidor(), datos);
}

export async function confirmar(id: string): Promise<boolean> {
  const listo = await confirmarSubida(await crearClienteServidor(), id);
  if (listo) revalidatePath("/", "layout");
  return listo;
}
