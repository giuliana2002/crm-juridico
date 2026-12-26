import "server-only";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/tipos";

export async function unirseConCodigoGuardado(
  supabase: SupabaseClient<Database>,
  usuario: User,
): Promise<boolean> {
  const { codigo, nombre } = usuario.user_metadata;
  if (typeof codigo !== "string") return false;
  const { data, error } = await supabase.rpc("canjear_codigo", {
    codigo,
    persona: typeof nombre === "string" ? nombre : "",
  });
  if (error) console.error("Error al canjear un código", error.code);
  return data === true;
}
