import "server-only";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export async function leerMiPerfil(id: string) {
  const supabase = await crearClienteServidor();
  const [perfil, companeros] = await Promise.all([
    supabase
      .from("perfiles")
      .select(
        "id, nombre, foto_en, telefono, colegiacion, especialidad, presentacion, presencia, vuelta_en, suplente_id, compartida",
      )
      .eq("id", id)
      .single(),
    supabase
      .from("perfiles")
      .select("id, nombre, telefono")
      .neq("id", id)
      .neq("papel", "cliente")
      .eq("activo", true)
      .order("nombre"),
  ]);
  const error = perfil.error ?? companeros.error;
  if (error) throw new Error("No se ha podido leer el perfil.", { cause: error });
  return { perfil: perfil.data!, companeros: companeros.data! };
}
export type MiPerfil = Awaited<ReturnType<typeof leerMiPerfil>>["perfil"];

/** Si la cuenta pide un código del móvil después de la contraseña. */
export async function leerSegundoPaso(): Promise<boolean> {
  const { data, error } = await (await crearClienteServidor()).auth.mfa.listFactors();
  if (error) throw new Error("No se ha podido leer el segundo paso.", { cause: error });
  return data.totp.length > 0;
}

export async function leerMiFicha() {
  const { data, error } = await (await crearClienteServidor()).rpc("mi_ficha").single();
  if (error) throw new Error("No se ha podido leer la ficha.", { cause: error });
  // Los tipos generados no saben que estas columnas pueden estar vacías.
  return data as { [Campo in keyof typeof data]: (typeof data)[Campo] | null };
}
export type MiFicha = Awaited<ReturnType<typeof leerMiFicha>>;

export async function leerEquipo() {
  const { data, error } = await (await crearClienteServidor()).rpc("mi_equipo");
  if (error) throw new Error("No se ha podido leer el equipo.", { cause: error });
  return data.map((persona) => ({
    ...persona,
    foto_en: persona.foto_en as string | null,
    telefono: persona.telefono as string | null,
    especialidad: persona.especialidad as string | null,
    presentacion: persona.presentacion as string | null,
    vuelta_en: persona.vuelta_en as string | null,
    suplente: persona.suplente as string | null,
    suplente_telefono: persona.suplente_telefono as string | null,
  }));
}

/** La cuenta de un cliente, si ya la tiene, para enseñar su foto en la ficha. */
export async function cuentaDeCliente(clienteId: string) {
  const { data, error } = await (
    await crearClienteServidor()
  )
    .from("perfiles")
    .select("id, nombre, foto_en, trato, avisar_por")
    .eq("cliente_id", clienteId)
    .eq("activo", true)
    .order("creado_en")
    .limit(1)
    .maybeSingle();
  if (error) throw new Error("No se ha podido leer la cuenta.", { cause: error });
  return data;
}
