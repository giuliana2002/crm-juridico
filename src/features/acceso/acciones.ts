"use server";

import type { Route } from "next";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { destinoSeguro } from "./destino";

export type EstadoAcceso = { error: string; correo: string } | null;

export async function entrar(_anterior: EstadoAcceso, datos: FormData): Promise<EstadoAcceso> {
  const correo = String(datos.get("correo") ?? "").trim();
  const contrasena = String(datos.get("contrasena") ?? "");
  if (!correo || !contrasena) return { error: "Escribe tu correo y tu contraseña.", correo };

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: correo,
    password: contrasena,
  });

  if (error?.code === "invalid_credentials") {
    return { error: "Correo o contraseña incorrectos.", correo };
  }
  if (error?.status === 429) {
    return { error: "Demasiados intentos. Espera unos minutos y vuelve a probar.", correo };
  }
  if (error) {
    console.error("Error al iniciar sesión", error.code ?? error.name);
    return { error: "Ahora mismo no se puede entrar. Vuelve a probar en unos minutos.", correo };
  }

  const { data: perfil } = await supabase
    .from("perfiles")
    .select("id")
    .eq("id", data.user.id)
    .maybeSingle();
  if (!perfil && !(await crearDespacho(supabase, data.user.user_metadata))) {
    await supabase.auth.signOut({ scope: "local" });
    return { error: "Tu usuario todavía no está en ningún despacho.", correo };
  }

  redirect(destinoSeguro(datos.get("siguiente")) as Route);
}

export type CamposRegistro = { nombre: string; despacho: string; correo: string };
export type EstadoRegistro = { error: string; campos: CamposRegistro } | null;

export async function registrarse(
  _anterior: EstadoRegistro,
  datos: FormData,
): Promise<EstadoRegistro> {
  const leer = (campo: string) => String(datos.get(campo) ?? "").trim();
  const campos = { nombre: leer("nombre"), despacho: leer("despacho"), correo: leer("correo") };
  const contrasena = String(datos.get("contrasena") ?? "");
  const fallo = (error: string) => ({ error, campos });

  if (!campos.nombre || !campos.despacho || !campos.correo) return fallo("Rellena todos los datos.");
  if (campos.nombre.length > 200 || campos.despacho.length > 200) {
    return fallo("El nombre es demasiado largo.");
  }
  if (contrasena.length < 12) return fallo("La contraseña debe tener al menos 12 caracteres.");

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.auth.signUp({
    email: campos.correo,
    password: contrasena,
    options: { data: { nombre: campos.nombre, despacho: campos.despacho } },
  });

  if (error?.code === "user_already_exists") {
    return fallo("Ya hay una cuenta con este correo. Entra con tu contraseña.");
  }
  if (error?.code === "email_address_invalid" || error?.code === "validation_failed") {
    return fallo("El correo no es correcto.");
  }
  if (error?.code === "weak_password") return fallo("Elige una contraseña más difícil de adivinar.");
  if (error?.status === 429) return fallo("Demasiados intentos. Espera unos minutos y vuelve a probar.");
  if (error || !data.session) {
    console.error("Error al registrarse", error?.code ?? "sin sesión");
    return fallo("Ahora mismo no se puede crear la cuenta. Vuelve a probar en unos minutos.");
  }
  if (!(await crearDespacho(supabase, data.user?.user_metadata))) {
    return fallo("La cuenta está creada, pero falta el despacho. Entra con tu contraseña para terminar.");
  }

  redirect("/");
}

/** También se llama al entrar, por si el registro se cortó antes de crear el despacho. */
async function crearDespacho(
  supabase: Awaited<ReturnType<typeof crearClienteServidor>>,
  registro: Record<string, unknown> | undefined,
): Promise<boolean> {
  if (typeof registro?.nombre !== "string" || typeof registro.despacho !== "string") return false;
  const { error } = await supabase.rpc("crear_despacho", {
    nombre_despacho: registro.despacho,
    nombre_persona: registro.nombre,
  });
  if (error) console.error("Error al crear el despacho", error.code);
  return !error;
}

export async function salir() {
  const supabase = await crearClienteServidor();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
