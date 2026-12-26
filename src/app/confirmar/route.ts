import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { unirseConCodigoGuardado } from "@/features/acceso/canje";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export async function GET(request: NextRequest) {
  const parametros = request.nextUrl.searchParams;
  const ir = (ruta: string) => NextResponse.redirect(new URL(ruta, request.url));
  const codigo = parametros.get("code");
  if (!codigo) return ir("/login?correo=caducado");

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.auth.exchangeCodeForSession(codigo);
  if (error || !data.user) return ir("/login?correo=confirmado");
  await unirseConCodigoGuardado(supabase, data.user);
  return ir("/");
}
