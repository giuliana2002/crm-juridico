"use server";

import { revalidatePath } from "next/cache";
import { buscarPerfil } from "@/features/acceso/perfil";
import type { EstadoPerfil } from "@/features/perfiles/acciones";
import { SESION_CERRADA } from "@/lib/supabase/fallo";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { erroresPorCampo } from "@/lib/validacion";
import { esquemaDespacho, esquemaEspacio, esquemaManera } from "./validacion";

const NO_GUARDADO = "No se ha podido guardar. Vuelve a probar.";
const SOLO_ADMINISTRACION = "Solo lo cambia quien administra el despacho.";
const MAXIMO_LOGOTIPO = 512 * 1024;

function resultado(error: { code: string } | null): EstadoPerfil {
  if (error) {
    console.error("Error al guardar la personalización", error.code);
    return { errores: { general: NO_GUARDADO } };
  }
  revalidatePath("/", "layout");
  return { guardado: true };
}

export async function guardarEspacio(_: EstadoPerfil, formulario: FormData): Promise<EstadoPerfil> {
  const perfil = await buscarPerfil();
  const leidos = esquemaEspacio.safeParse(Object.fromEntries(formulario));
  if (!leidos.success) return { errores: erroresPorCampo(leidos.error) };
  if (!perfil) return { errores: { general: SESION_CERRADA } };
  const supabase = await crearClienteServidor();
  return resultado((await supabase.from("perfiles").update(leidos.data).eq("id", perfil.id)).error);
}

export async function guardarManera(_: EstadoPerfil, formulario: FormData): Promise<EstadoPerfil> {
  const perfil = await buscarPerfil();
  const leidos = esquemaManera.safeParse(Object.fromEntries(formulario));
  if (!leidos.success) return { errores: erroresPorCampo(leidos.error) };
  if (!perfil) return { errores: { general: SESION_CERRADA } };
  const supabase = await crearClienteServidor();
  return resultado((await supabase.from("perfiles").update(leidos.data).eq("id", perfil.id)).error);
}

export async function guardarDespacho(
  _: EstadoPerfil,
  formulario: FormData,
): Promise<EstadoPerfil> {
  const perfil = await buscarPerfil();
  const leidos = esquemaDespacho.safeParse(Object.fromEntries(formulario));
  if (!leidos.success) return { errores: erroresPorCampo(leidos.error) };
  if (!perfil) return { errores: { general: SESION_CERRADA } };
  if (perfil.papel !== "administracion") return { errores: { general: SOLO_ADMINISTRACION } };
  const supabase = await crearClienteServidor();
  return resultado(
    (await supabase.from("despachos").update(leidos.data).eq("id", perfil.despachoId)).error,
  );
}

/** El logotipo llega ya reducido desde el navegador. Sin imagen, se quita el que hubiera. */
export async function cambiarLogotipo(formulario: FormData): Promise<{ error?: string }> {
  const perfil = await buscarPerfil();
  if (perfil?.papel !== "administracion") return { error: SOLO_ADMINISTRACION };
  const supabase = await crearClienteServidor();
  const almacen = supabase.storage.from("logotipos");
  const imagen = formulario.get("imagen");

  if (imagen instanceof File) {
    const bytes = new Uint8Array(await imagen.arrayBuffer());
    const esPng = [0x89, 0x50, 0x4e, 0x47].every((byte, indice) => bytes[indice] === byte);
    if (!esPng || bytes.length > MAXIMO_LOGOTIPO) {
      return { error: "Esa imagen no vale. Prueba con otra más sencilla." };
    }
    const { error } = await almacen.upload(perfil.despachoId, bytes, {
      contentType: "image/png",
      upsert: true,
    });
    if (error) {
      console.error("Error al subir un logotipo", error.name);
      return { error: "No se ha podido subir. Vuelve a probar." };
    }
  } else {
    const { error } = await almacen.remove([perfil.despachoId]);
    if (error) return { error: "No se ha podido quitar. Vuelve a probar." };
  }

  const { error } = await supabase
    .from("despachos")
    .update({ logo_en: imagen instanceof File ? new Date().toISOString() : null })
    .eq("id", perfil.despachoId);
  return error ? { error: NO_GUARDADO } : (revalidatePath("/", "layout"), {});
}
