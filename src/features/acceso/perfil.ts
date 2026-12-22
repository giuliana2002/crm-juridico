import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export type Perfil = { id: string; nombre: string; despachoId: string; despacho: string };

/** Perfil de quien ha entrado, o `null` si no hay sesión o no tiene despacho. */
export const buscarPerfil = cache(async (): Promise<Perfil | null> => {
  const supabase = await crearClienteServidor();
  const { data: sesion } = await supabase.auth.getClaims();
  if (!sesion) return null;

  const { data, error } = await supabase
    .from("perfiles")
    .select("id, nombre, despacho_id, despachos (nombre)")
    .eq("id", sesion.claims.sub)
    .maybeSingle();
  if (error) throw new Error("No se ha podido leer el perfil.", { cause: error });
  if (!data) return null;

  return {
    id: data.id,
    nombre: data.nombre,
    despachoId: data.despacho_id,
    despacho: data.despachos.nombre,
  };
});

/** Como `buscarPerfil`, pero lleva a la pantalla de acceso si no lo hay. */
export async function obtenerPerfil(): Promise<Perfil> {
  return (await buscarPerfil()) ?? redirect("/login");
}
