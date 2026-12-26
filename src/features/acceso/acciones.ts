"use server";

import type { Route } from "next";
import { redirect } from "next/navigation";
import { ipDeLaVisita } from "@/lib/ip";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { unirseConCodigoGuardado } from "./canje";
import { destinoSeguro } from "./destino";
import { comprobarCodigoMovil, faltaSegundoPaso } from "./segundo-paso";

const MUCHOS_INTENTOS = "Demasiados intentos. Espera un cuarto de hora y vuelve a probar.";

export type EstadoAcceso = { error: string; correo: string } | null;

export async function entrar(_anterior: EstadoAcceso, datos: FormData): Promise<EstadoAcceso> {
  const correo = String(datos.get("correo") ?? "").trim();
  const contrasena = String(datos.get("contrasena") ?? "");
  if (!correo || !contrasena) return { error: "Escribe tu correo y tu contraseña.", correo };

  const supabase = await crearClienteServidor();
  const ip = await ipDeLaVisita();
  const { data: puede, error: errorFreno } = await supabase.rpc("puede_entrar", { correo, ip });
  if (errorFreno) {
    console.error("Error al contar los intentos", errorFreno.code);
    return { error: "Ahora mismo no se puede entrar. Vuelve a probar en unos minutos.", correo };
  }
  if (!puede) return { error: MUCHOS_INTENTOS, correo };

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
    return { error: MUCHOS_INTENTOS, correo };
  }
  if (error) {
    console.error("Error al iniciar sesión", error.code ?? error.name);
    return { error: "Ahora mismo no se puede entrar. Vuelve a probar en unos minutos.", correo };
  }

  await supabase.rpc("he_entrado", { ip });

  const siguiente = destinoSeguro(datos.get("siguiente"));
  if (await faltaSegundoPaso(supabase)) {
    redirect(`/segundo-paso?${new URLSearchParams({ siguiente })}`);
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

  redirect(siguiente as Route);
}

export async function darSegundoPaso(
  _anterior: { error: string } | null,
  datos: FormData,
): Promise<{ error: string } | null> {
  const supabase = await crearClienteServidor();
  const { data: lista } = await supabase.auth.mfa.listFactors();
  const factor = lista?.totp[0];
  if (!factor) redirect("/login");
  const fallo = await comprobarCodigoMovil(supabase, factor.id, datos.get("codigo"));
  if (fallo) return { error: fallo };
  redirect(destinoSeguro(datos.get("siguiente")) as Route);
}

export async function salir() {
  const supabase = await crearClienteServidor();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
