"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { guardarCliente, type ErroresCliente } from "./datos";
import type { DatosCliente } from "./validacion";

export type EstadoCliente = { errores: ErroresCliente } | null;

export async function guardar(
  nuevo: boolean,
  _anterior: EstadoCliente,
  formulario: FormData,
): Promise<EstadoCliente> {
  // `guardarCliente` comprueba cada campo; la base de datos, de qué despacho es quien guarda.
  const datos = Object.fromEntries(formulario) as unknown as DatosCliente;
  const resultado = await guardarCliente(await crearClienteServidor(), datos, { nuevo });
  if (!resultado.ok) return { errores: resultado.errores };

  revalidatePath("/clientes", "layout");
  redirect(`/clientes/${resultado.id}`);
}
