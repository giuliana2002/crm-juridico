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
  /** Sin elegir: el del despacho para los clientes, «noche» para el resto. */
  fondo: Fondo | null;
  orden: Orden;
  avisoDias: number;
  trato: string | null;
  letra: Letra;
  avisarPor: Canal | null;
  /** Cómo se presenta el despacho a sus clientes. */
  color: Fondo;
  saludo: string | null;
  logoEn: string | null;
};

/** Perfil de quien ha entrado, o `null` si no hay sesión o no tiene acceso. */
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
