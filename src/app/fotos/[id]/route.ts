import type { NextRequest } from "next/server";
import { z } from "zod";
import { crearClienteServidor } from "@/lib/supabase/servidor";

/** Las fotos son privadas: el almacén decide quién ve cada una. */
export async function GET(_request: NextRequest, { params }: RouteContext<"/fotos/[id]">) {
  const { id } = await params;
  const nada = () => new Response(null, { status: 404 });
  if (!z.uuid().safeParse(id).success) return nada();

  const supabase = await crearClienteServidor();
  const { data } = await supabase.storage.from("fotos").download(id);
  if (!data) return nada();
  return new Response(data, {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
