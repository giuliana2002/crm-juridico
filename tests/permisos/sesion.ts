import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/tipos";

export const DESPACHO_A = "a0000000-0000-4000-8000-000000000001";
export const DESPACHO_B = "b0000000-0000-4000-8000-000000000001";

export function clienteSinSesion(): SupabaseClient<Database> {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false } },
  );
}

export async function entrar(email: string): Promise<SupabaseClient<Database>> {
  const cliente = clienteSinSesion();
  const { error } = await cliente.auth.signInWithPassword({
    email,
    password: process.env.DEMO_PASSWORD!,
  });
  if (error) throw error;
  return cliente;
}
