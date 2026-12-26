"use server";

import { revalidatePath } from "next/cache";
import { comprobarCodigoMovil } from "@/features/acceso/segundo-paso";
import { explicarFallo } from "@/lib/supabase/fallo";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export type EstadoAlta = {
  error?: string;
  factor?: { id: string; qr: string; secreto: string };
} | null;
type EstadoCodigo = { error?: string } | null;

export async function empezarSegundoPaso(): Promise<EstadoAlta> {
  const supabase = await crearClienteServidor();
  const { data: lista } = await supabase.auth.mfa.listFactors();
  // Uno que se dejó a medias impediría empezar de nuevo.
  for (const factor of lista?.all ?? []) {
    if (factor.status === "unverified") await supabase.auth.mfa.unenroll({ factorId: factor.id });
  }
  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: "totp",
    issuer: "CRM jurídico",
  });
  if (error) {
    console.error("Error al poner el segundo paso", error.code ?? error.name);
    return { error: await explicarFallo(supabase, "No se ha podido preparar. Vuelve a probar.") };
  }
  return { factor: { id: data.id, qr: data.totp.qr_code, secreto: data.totp.secret } };
}

export async function confirmarSegundoPaso(
  _anterior: EstadoCodigo,
  datos: FormData,
): Promise<EstadoCodigo> {
  const supabase = await crearClienteServidor();
  const fallo = await comprobarCodigoMovil(
    supabase,
    String(datos.get("factor") ?? ""),
    datos.get("codigo"),
  );
  if (fallo) return { error: fallo };
  revalidatePath("/perfil");
  return null;
}

export async function quitarSegundoPaso(
  _anterior: EstadoCodigo,
  datos: FormData,
): Promise<EstadoCodigo> {
  const supabase = await crearClienteServidor();
  const { data: lista } = await supabase.auth.mfa.listFactors();
  const factorId = lista?.totp[0]?.id;
  if (!factorId) return { error: await explicarFallo(supabase) };
  const fallo = await comprobarCodigoMovil(supabase, factorId, datos.get("codigo"));
  if (fallo) return { error: fallo };
  const { error } = await supabase.auth.mfa.unenroll({ factorId });
  if (error) return { error: "No se ha podido quitar. Vuelve a probar." };
  revalidatePath("/perfil");
  return null;
}
