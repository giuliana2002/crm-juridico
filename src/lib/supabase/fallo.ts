import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./tipos";

export const SESION_CERRADA =
  "Tu sesión se ha cerrado. Entra en otra pestaña y vuelve a guardar aquí: lo escrito no se pierde.";

/** Si no se ha podido guardar porque la sesión se acabó, lo dice; si no, deja el aviso normal. */
export async function explicarFallo(
  supabase: SupabaseClient<Database>,
  aviso = "No se ha podido guardar. Vuelve a probar.",
): Promise<string> {
  const { data } = await supabase.auth.getClaims();
  return data ? aviso : SESION_CERRADA;
}
