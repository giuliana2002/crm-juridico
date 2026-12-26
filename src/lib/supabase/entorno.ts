// Next.js solo sustituye estas variables si se escriben enteras.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const clave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !clave) {
  throw new Error(
    "Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Mira .env.example.",
  );
}

export const supabaseUrl: string = url;
export const supabaseClave: string = clave;
