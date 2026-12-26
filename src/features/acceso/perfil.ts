import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import type { Database } from "@/lib/supabase/tipos";
import type { Canal, Fondo, Letra, Orden } from "@/features/personalizar/opciones";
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
  fondo: Fondo | null;
  orden: Orden;
  avisoDias: number;
  trato: string | null;
  letra: Letra;
  avisarPor: Canal | null;
  color: Fondo;
  saludo: string | null;
  logoEn: string | null;
};

export const buscarPerfil = cache(async (): Promise<Perfil | null> => {
  const supabase = await crearClienteServidor();
  const { data: sesion } = await supabase.auth.getClaims();
  if (!sesion) return null;

  const { data, error } = await supabase
    .from("perfiles")
    .select(
      "id, nombre, papel, foto_en, presencia, vuelta_en, fondo, orden, aviso_dias, trato, letra, avisar_por, despacho_id, despachos (nombre, color, saludo, logo_en)",
    )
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
    fondo: data.fondo,
    orden: data.orden,
    avisoDias: data.aviso_dias,
    trato: data.trato,
    letra: data.letra,
    avisarPor: data.avisar_por,
    color: data.despachos.color,
    saludo: data.despachos.saludo,
    logoEn: data.despachos.logo_en,
  };
});

export async function obtenerPerfil(): Promise<Perfil> {
  const perfil = (await buscarPerfil()) ?? redirect("/login");
  if (perfil.papel === "cliente") redirect("/mi-carpeta");
  return perfil;
}

export async function obtenerPerfilCliente(): Promise<Perfil> {
  const perfil = (await buscarPerfil()) ?? redirect("/login");
  if (perfil.papel !== "cliente") redirect("/");
  return perfil;
}
