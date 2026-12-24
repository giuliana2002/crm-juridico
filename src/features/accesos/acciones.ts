"use server";

import { revalidatePath } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export type Respuesta = { codigo?: string; error?: string };

const FALLO = "No se ha podido hacer. Recarga la página y vuelve a probar.";

// Los permisos los comprueba cada función de la base de datos.
function responder({ data, error }: { data?: unknown; error: { code: string } | null }): Respuesta {
  if (error) {
    console.error("Error al cambiar los accesos", error.code);
    return { error: FALLO };
  }
  revalidatePath("/", "layout");
  return typeof data === "string" ? { codigo: data } : {};
}

export async function aceptar(solicitud: string): Promise<Respuesta> {
  return responder(await (await crearClienteServidor()).rpc("aceptar_solicitud", { solicitud }));
}

export async function rechazar(solicitud: string, deshacer = false): Promise<Respuesta> {
  return responder(
    await (await crearClienteServidor()).rpc("rechazar_solicitud", { solicitud, deshacer }),
  );
}

export async function invitar(_anterior: Respuesta | null, datos: FormData): Promise<Respuesta> {
  const para = datos.get("papel") === "abogado" ? "abogado" : "cliente";
  const ficha = para === "cliente" ? String(datos.get("ficha") ?? "") : "";
  const supabase = await crearClienteServidor();
  let persona = String(datos.get("nombre") ?? "").trim();
  if (ficha) {
    const { data } = await supabase.from("clientes").select("nombre").eq("id", ficha).maybeSingle();
    if (!data) return { error: "Esa ficha ya no existe." };
    persona = data.nombre;
  }
  if (!persona) return { error: "Escribe su nombre." };
  if (persona.length > 200) return { error: "El nombre es demasiado largo." };
  return responder(await supabase.rpc("invitar", { para, persona, ficha: ficha || undefined }));
}

export async function renovar(invitacion: string): Promise<Respuesta> {
  return responder(await (await crearClienteServidor()).rpc("renovar_invitacion", { invitacion }));
}

export async function anular(invitacion: string): Promise<Respuesta> {
  return responder(await (await crearClienteServidor()).rpc("anular_invitacion", { invitacion }));
}

export async function cambiarAcceso(persona: string, permitir: boolean): Promise<Respuesta> {
  return responder(
    await (await crearClienteServidor()).rpc("cambiar_acceso", { persona, permitir }),
  );
}
