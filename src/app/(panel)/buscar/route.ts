import type { NextRequest } from "next/server";
import { buscarTodo } from "@/features/busqueda/datos";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export async function GET(peticion: NextRequest) {
  const texto = (peticion.nextUrl.searchParams.get("q") ?? "").slice(0, 200);
  return Response.json(await buscarTodo(await crearClienteServidor(), texto), {
    headers: { "cache-control": "no-store" },
  });
}
