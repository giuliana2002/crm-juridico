import "server-only";
import { cache } from "react";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { leerTodas } from "@/lib/supabase/todas";

/** Solicitudes sin responder. La base de datos solo se las enseña a la administración. */
export const contarPendientes = cache(async (): Promise<number> => {
  const { count, error } = await (
    await crearClienteServidor()
  )
    .from("solicitudes")
    .select("id", { count: "exact", head: true })
    .eq("estado", "pendiente");
  if (error) throw new Error("No se han podido contar las solicitudes.", { cause: error });
  return count ?? 0;
});

export async function leerAccesos() {
  const supabase = await crearClienteServidor();
  const campos = "id, papel, nombre, telefono, correo, colegiacion, motivo, horario, creado_en";
  const [pendientes, rechazadas, invitaciones, personas, clientes] = await Promise.all([
    supabase.from("solicitudes").select(campos).eq("estado", "pendiente").order("creado_en"),
    supabase
      .from("solicitudes")
      .select(campos)
      .eq("estado", "rechazada")
      .order("respondida_en", { ascending: false })
      .limit(10),
    supabase
      .from("invitaciones")
      .select("id, papel, nombre, cliente_id, caduca_en, usada_en, anulada_en")
      .order("creado_en", { ascending: false })
      .limit(20),
    supabase
      .from("perfiles")
      .select("id, nombre, papel, activo, cliente_id")
      .order("papel")
      .order("nombre"),
    leerTodas((desde, hasta) =>
      supabase
        .from("clientes")
        .select("id, nombre")
        .order("nombre")
        .order("id")
        .range(desde, hasta),
    ),
  ]);
  const error =
    pendientes.error ?? rechazadas.error ?? invitaciones.error ?? personas.error ?? clientes.error;
  if (error) throw new Error("No se han podido leer los accesos.", { cause: error });
  return {
    pendientes: pendientes.data!,
    rechazadas: rechazadas.data!,
    invitaciones: invitaciones.data!,
    personas: personas.data!,
    /** Fichas que todavía no tienen cuenta, para invitar a su cliente. */
    fichas: clientes.data!.filter(({ id }) => !personas.data!.some((p) => p.cliente_id === id)),
  };
}

type Accesos = Awaited<ReturnType<typeof leerAccesos>>;
export type Solicitud = Accesos["pendientes"][number];
export type Invitacion = Accesos["invitaciones"][number];
export type Persona = Accesos["personas"][number];

export async function misAsuntos() {
  const { data, error } = await (await crearClienteServidor()).rpc("mis_asuntos");
  if (error) throw new Error("No se han podido leer los asuntos.", { cause: error });
  return data;
}
