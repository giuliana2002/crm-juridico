"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  esquemaCuenta,
  esquemaSolicitudAbogado,
  esquemaSolicitudCliente,
} from "@/features/accesos/validacion";
import type { Fondo } from "@/features/personalizar/opciones";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { erroresPorCampo } from "@/lib/validacion";
import { unirseConCodigoGuardado } from "./canje";

type Errores = Partial<Record<string, string>>;

export type EstadoSolicitud = { errores?: Errores; enviada?: boolean } | null;

export async function pedirAcceso(
  quien: "cliente" | "abogado",
  _anterior: EstadoSolicitud,
  formulario: FormData,
): Promise<EstadoSolicitud> {
  const datos = Object.fromEntries(formulario);
  const leidos =
    quien === "cliente"
      ? esquemaSolicitudCliente.safeParse(datos)
      : esquemaSolicitudAbogado.safeParse(datos);
  if (!leidos.success) return { errores: erroresPorCampo(leidos.error) };

  const { permiso, ...solicitud } = leidos.data;
  if (!permiso) return null;
  const { error } = await (
    await crearClienteServidor()
  ).rpc("pedir_acceso", {
    para: quien,
    ...solicitud,
  });
  if (error) {
    console.error("Error al guardar una solicitud", error.code);
    return {
      errores: { general: "Ahora mismo no podemos recibirla. Vuelve a probar en un rato." },
    };
  }
  return { enviada: true };
}

export type Invitado = {
  codigo: string;
  papel: string;
  nombre: string;
  despacho: string;
  despacho_id: string;
  color: Fondo;
  saludo: string | null;
  logo_en: string | null;
};
export type EstadoCodigo = { error?: string; invitado?: Invitado } | null;

export async function comprobarCodigo(
  _anterior: EstadoCodigo,
  formulario: FormData,
): Promise<EstadoCodigo> {
  const codigo = String(formulario.get("codigo") ?? "")
    .trim()
    .slice(0, 40);
  if (!codigo) return { error: "Escribe el código." };
  const { data, error } = await (await crearClienteServidor()).rpc("mirar_codigo", { codigo });
  if (error) return { error: "Ahora mismo no se puede comprobar. Vuelve a probar en un rato." };
  const invitado = data.at(0);
  if (!invitado) {
    return {
      error: "Ese código no vale: está mal escrito, usado o caducado. Pide otro al despacho.",
    };
  }
  return { invitado: { codigo, ...invitado } };
}

export type EstadoCuenta = { errores?: Errores; porConfirmar?: string } | null;

export async function crearCuenta(
  _anterior: EstadoCuenta,
  formulario: FormData,
): Promise<EstadoCuenta> {
  const leidos = esquemaCuenta.safeParse(Object.fromEntries(formulario));
  if (!leidos.success) return { errores: erroresPorCampo(leidos.error) };
  const { codigo, nombre, correo, contrasena } = leidos.data;

  const supabase = await crearClienteServidor();
  const { data: invitado } = await supabase.rpc("mirar_codigo", { codigo });
  if (!invitado?.length)
    return { errores: { general: "El código ya no vale. Pide otro al despacho." } };

  const origen = (await headers()).get("origin");
  const { data, error } = await supabase.auth.signUp({
    email: correo,
    password: contrasena,
    options: {
      data: { codigo, nombre },
      emailRedirectTo: origen ? `${origen}/confirmar` : undefined,
    },
  });
  if (error?.code === "user_already_exists" || error?.code === "email_exists") {
    return { errores: { correo: "Ya hay una cuenta con ese correo." } };
  }
  if (error?.code === "weak_password") {
    return { errores: { contrasena: "Esa contraseña es fácil de adivinar. Prueba con otra." } };
  }
  if (error || !data.user) {
    console.error("Error al crear una cuenta", error?.code ?? error?.name);
    return {
      errores: { general: "Ahora mismo no se puede crear la cuenta. Vuelve a probar en un rato." },
    };
  }
  if (!data.session) return { porConfirmar: correo };

  if (!(await unirseConCodigoGuardado(supabase, data.user))) {
    await supabase.auth.signOut({ scope: "local" });
    return { errores: { general: "El código ya no vale. Pide otro al despacho." } };
  }
  redirect("/");
}
