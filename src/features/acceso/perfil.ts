import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import type { Database } from "@/lib/supabase/tipos";
import { presenciaActual, type Presencia } from "@/features/perfiles/presencia";

export type Papel = Database["public"]["Enums"]["papel"];
export type Perfil = {
  id: string;
  nombre: string;
  papel: Papel;
  despachoId: string;
  despacho: string;
  fotoEn: string | null;
  presencia: Presencia;
};

/** Perfil de quien ha entrado, o `null` si no hay sesión o no tiene acceso. */
export const buscarPerfil = cache(async (): Promise<Perfil | null> => {
  const supabase = await crearClienteServidor();
  const { data: sesion } = await supabase.auth.getClaims();
  if (!sesion) return null;

  const { data, error } = await supabase
    .from("perfiles")
    .select("id, nombre, papel, foto_en, presencia, vuelta_en, despacho_id, despachos (nombre)")
    .eq("id", sesion.claims.sub)
    .maybeSingle();
  if (error) throw new Error("No se ha podido leer el perfil.", { cause: error });
  if (!data) return null;

  return {
    id: data.id,
    nombre: data.nombre,
    papel: data.papel,
    despachoId: data.despacho_id,
    despacho: data.despachos.nombre,
    fotoEn: data.foto_en,
    presencia: presenciaActual(data.presencia, data.vuelta_en),
  };
});

/** Perfil de quien trabaja en el despacho. Los clientes van a su carpeta. */
export async function obtenerPerfil(): Promise<Perfil> {
  const perfil = (await buscarPerfil()) ?? redirect("/login");
  if (perfil.papel === "cliente") redirect("/mi-carpeta");
  return perfil;
}

/** Perfil de un cliente. Quien trabaja en el despacho va a Inicio. */
export async function obtenerPerfilCliente(): Promise<Perfil> {
  const perfil = (await buscarPerfil()) ?? redirect("/login");
  if (perfil.papel !== "cliente") redirect("/");
  return perfil;
}
