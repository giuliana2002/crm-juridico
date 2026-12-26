import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/tipos";

/** Ha entrado con la contraseña, pero su cuenta pide además el código del móvil. */
export async function faltaSegundoPaso(supabase: SupabaseClient<Database>): Promise<boolean> {
  const { data } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  return data?.currentLevel === "aal1" && data.nextLevel === "aal2";
}

/** Comprueba el código del móvil. Devuelve qué ha ido mal, o `null` si vale. */
export async function comprobarCodigoMovil(
  supabase: SupabaseClient<Database>,
  factorId: string,
  escrito: unknown,
): Promise<string | null> {
  const code = String(escrito ?? "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(code)) return "Escribe las seis cifras.";
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
  if (!error) return null;
  if (error.status === 429) return "Demasiados intentos. Espera un minuto y vuelve a probar.";
  if (error.code === "mfa_verification_failed") {
    return "Ese código no vale. Escribe el que sale ahora en tu móvil.";
  }
  console.error("Error al comprobar el segundo paso", error.code ?? error.name);
  return "Ahora mismo no se puede comprobar. Vuelve a probar en unos minutos.";
}
