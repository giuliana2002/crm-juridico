import type { SupabaseClient } from "@supabase/supabase-js";
import { registrarActuacion } from "@/features/expedientes/datos";
import { esquemaActuacion } from "@/features/expedientes/validacion";
import { guardarPlazo } from "@/features/plazos/datos";
import { esquemaPlazo } from "@/features/plazos/validacion";
import type { Database } from "@/lib/supabase/tipos";
import { erroresPorCampo } from "@/lib/validacion";

/** Cada campo se llama igual que en el formulario, para enseñar el error junto a él. */
export type DatosLlamada = {
  id: string;
  tarea_id: string;
  llamada_expediente: string;
  llamada_texto: string;
  /** Lo siguiente que hay que hacer es opcional: sin texto ni fecha, solo se apunta la llamada. */
  llamada_tarea?: string;
  llamada_fecha?: string;
  llamada_tipo?: string;
};
export type ErroresLlamada = Partial<Record<keyof DatosLlamada | "general", string>>;

/** Los `id` los pone el formulario para que enviarlo dos veces no duplique nada. */
export async function registrarLlamada(
  supabase: SupabaseClient<Database>,
  datos: DatosLlamada,
  hoy: string,
): Promise<{ ok: true } | { ok: false; errores: ErroresLlamada }> {
  const expediente_id = datos.llamada_expediente;
  const llamada = {
    id: datos.id,
    expediente_id,
    tipo: "llamada" as const,
    texto: datos.llamada_texto,
    fecha: hoy,
  };
  const conTarea = Boolean(datos.llamada_tarea?.trim() || datos.llamada_fecha);
  const tarea = {
    id: datos.tarea_id,
    expediente_id,
    tipo: datos.llamada_tipo as "tarea" | undefined,
    titulo: datos.llamada_tarea ?? "",
    fecha: datos.llamada_fecha ?? "",
  };

  // Se comprueban las dos antes de guardar ninguna.
  const revisiones = [
    esquemaActuacion.safeParse(llamada),
    ...(conTarea ? [esquemaPlazo.safeParse(tarea)] : []),
  ];
  const errores: ErroresLlamada = {};
  for (const { error } of revisiones) {
    if (!error) continue;
    const campos = erroresPorCampo<"expediente_id" | "texto" | "titulo" | "fecha">(error);
    if (campos.expediente_id) errores.llamada_expediente = "Elige el expediente.";
    if (campos.texto) errores.llamada_texto = campos.texto;
    if (campos.titulo) errores.llamada_tarea = campos.titulo;
    if (campos.fecha) errores.llamada_fecha = campos.fecha;
    if (Object.keys(errores).length === 0) errores.general = "Revisa los datos.";
  }
  if (Object.keys(errores).length > 0) return { ok: false, errores };

  const apuntada = await registrarActuacion(supabase, llamada);
  if (!apuntada.ok) return { ok: false, errores: { general: apuntada.errores.general } };
  if (!conTarea) return { ok: true };

  const guardada = await guardarPlazo(supabase, tarea, { nuevo: true });
  if (guardada.ok) return { ok: true };
  return {
    ok: false,
    errores: {
      general: `La llamada ya está apuntada, pero lo siguiente no. ${guardada.errores.general ?? "Vuelve a intentarlo."}`,
    },
  };
}
