"use server";

import { revalidatePath } from "next/cache";
import { buscarPerfil } from "@/features/acceso/perfil";
import { explicarFallo } from "@/lib/supabase/fallo";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { erroresPorCampo } from "@/lib/validacion";
import { esquemaFicha, esquemaPerfil } from "./validacion";

export type EstadoPerfil = {
  errores?: Partial<Record<string, string>>;
  guardado?: boolean;
} | null;

const NO_GUARDADO = "No se ha podido guardar. Vuelve a probar.";
const MAXIMO_FOTO = 512 * 1024;

export async function guardarPerfil(
  _anterior: EstadoPerfil,
  formulario: FormData,
): Promise<EstadoPerfil> {
  const perfil = await buscarPerfil();
  if (!perfil || perfil.papel === "cliente") {
    return { errores: { general: await explicarFallo(await crearClienteServidor()) } };
  }
  const leidos = esquemaPerfil.safeParse(Object.fromEntries(formulario));
  if (!leidos.success) return { errores: erroresPorCampo(leidos.error) };

  const { error } = await (
    await crearClienteServidor()
  )
    .from("perfiles")
    .update(leidos.data)
    .eq("id", perfil.id);
  if (error) {
    console.error("Error al guardar un perfil", error.code);
    return { errores: { general: NO_GUARDADO } };
  }
  revalidatePath("/", "layout");
  return { guardado: true };
}

export async function guardarFicha(
  _anterior: EstadoPerfil,
  formulario: FormData,
): Promise<EstadoPerfil> {
  const leidos = esquemaFicha.safeParse(Object.fromEntries(formulario));
  if (!leidos.success) return { errores: erroresPorCampo(leidos.error) };

  // Los tipos generados no admiten datos vacíos en los parámetros, pero la función sí.
  const datos = leidos.data as { [Campo in keyof typeof leidos.data]: string };
  const { error } = await (await crearClienteServidor()).rpc("guardar_mi_ficha", datos);
  if (error?.code === "23505") {
    return {
      errores: { nif: "No podemos guardar este número. Llama al despacho para revisarlo." },
    };
  }
  if (error) {
    console.error("Error al guardar la ficha de un cliente", error.code);
    return { errores: { general: await explicarFallo(await crearClienteServidor()) } };
  }
  revalidatePath("/", "layout");
  return { guardado: true };
}

/** La foto llega ya reducida desde el navegador. Sin foto, se quita la que hubiera. */
export async function cambiarFoto(formulario: FormData): Promise<{ error?: string }> {
  const perfil = await buscarPerfil();
  if (!perfil) return { error: "Vuelve a entrar para cambiar la foto." };
  const supabase = await crearClienteServidor();
  const foto = formulario.get("imagen");

  if (foto instanceof File) {
    const bytes = new Uint8Array(await foto.arrayBuffer());
    const esJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    if (!esJpeg || bytes.length > MAXIMO_FOTO)
      return { error: "Esa imagen no vale. Prueba con otra." };
    const { error } = await supabase.storage
      .from("fotos")
      .upload(perfil.id, bytes, { contentType: "image/jpeg", upsert: true });
    if (error) {
      console.error("Error al subir una foto", error.name);
      return { error: "No se ha podido subir. Vuelve a probar." };
    }
  } else {
    const { error } = await supabase.storage.from("fotos").remove([perfil.id]);
    if (error) return { error: "No se ha podido quitar. Vuelve a probar." };
  }

  const { error } = await supabase
    .from("perfiles")
    .update({ foto_en: foto instanceof File ? new Date().toISOString() : null })
    .eq("id", perfil.id);
  if (error) return { error: NO_GUARDADO };
  revalidatePath("/", "layout");
  return {};
}
