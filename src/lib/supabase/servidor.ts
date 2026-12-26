import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cookieOptions } from "./cookies";
import { supabaseClave, supabaseUrl } from "./entorno";
import type { Database } from "./tipos";

export async function crearClienteServidor() {
  const almacen = await cookies();

  return createServerClient<Database>(supabaseUrl, supabaseClave, {
    cookieOptions,
    cookies: {
      getAll: () => almacen.getAll(),
      setAll(nuevas) {
        try {
          for (const { name, value, options } of nuevas) almacen.set(name, value, options);
        } catch {
          // Las páginas no pueden escribir cookies; de renovarlas se ocupa `proxy.ts`.
        }
      },
    },
  });
}
