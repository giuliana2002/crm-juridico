import { existsSync } from "node:fs";

export function cargarEntornoDePruebas() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url || !["127.0.0.1", "localhost"].includes(new URL(url).hostname)) {
    throw new Error(
      "Estas pruebas solo se ejecutan con la base de datos local. Ejecuta: npm run bd:iniciar",
    );
  }
}
