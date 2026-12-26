import type { NextRequest } from "next/server";
import { obtenerEnlace } from "@/features/documentos/datos";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export async function GET(peticion: NextRequest, { params }: RouteContext<"/documentos/[id]/archivo">) {
  const enlace = await obtenerEnlace(await crearClienteServidor(), (await params).id, {
    descargar: peticion.nextUrl.searchParams.has("descargar"),
  });
  if (!enlace) return new Response("Este documento no existe.", { status: 404 });
  return new Response(null, {
    status: 302,
    headers: { location: enlace, "cache-control": "no-store" },
  });
}
