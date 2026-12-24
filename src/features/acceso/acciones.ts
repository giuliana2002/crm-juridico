"use server";

import type { Route } from "next";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { unirseConCodigoGuardado } from "./canje";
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
  if (error?.code === "email_not_confirmed") {
    return { error: "Confirma antes tu correo con el enlace que te enviamos.", correo };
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
  if (!perfil && !(await unirseConCodigoGuardado(supabase, data.user))) {
    await supabase.auth.signOut({ scope: "local" });
    return {
      error: "Tu cuenta no tiene acceso al despacho. Pide un código a quien lo administra.",
      correo,
    };
  }

  redirect(destinoSeguro(datos.get("siguiente")) as Route);
}

export async function salir() {
  const supabase = await crearClienteServidor();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
