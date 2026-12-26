import type { NextRequest } from "next/server";
import { actualizarSesion } from "@/lib/supabase/sesion";

export function proxy(request: NextRequest) {
  return actualizarSesion(request);
}

export const config = {
  matcher: ["/((?!api/cron/|_next/static|_next/image|icon.png|favicon.ico).*)"],
};
