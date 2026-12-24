import { createClient } from "@supabase/supabase-js";
import { supabaseClave, supabaseUrl } from "@/lib/supabase/entorno";
import type { Database } from "@/lib/supabase/tipos";

/**
 * Supabase pausa los proyectos gratuitos que pasan una semana sin uso. Vercel llama aquí cada día.
 * No necesita clave: solo pregunta la hora a la base de datos.
 */
export async function GET() {
  const supabase = createClient<Database>(supabaseUrl, supabaseClave, {
    auth: { persistSession: false },
  });
  const { error } = await supabase.rpc("latido");
  if (error) console.error("La base de datos no responde", error.code);
  return Response.json(
    { activo: !error },
    { status: error ? 503 : 200, headers: { "cache-control": "no-store" } },
  );
}
