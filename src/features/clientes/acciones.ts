"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { buscarConflictos, type Conflictos } from "./conflictos";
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

const esquemaConflicto = z.object({
  clienteId: z.uuid().optional(),
  cliente: z.string().max(200).optional(),
  contrario: z.string().max(200).optional(),
});

/** Se llama mientras se rellena un formulario, antes de aceptar el asunto. */
export async function mirarConflictos(
  datos: z.input<typeof esquemaConflicto>,
): Promise<Conflictos> {
  return buscarConflictos(await crearClienteServidor(), esquemaConflicto.parse(datos));
}
