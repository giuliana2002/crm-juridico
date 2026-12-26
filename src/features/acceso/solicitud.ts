import { esquemaSolicitudAbogado, esquemaSolicitudCliente } from "@/features/accesos/validacion";
import { supabaseClave, supabaseUrl } from "@/lib/supabase/entorno";
import { erroresPorCampo } from "@/lib/validacion";

export type EstadoSolicitud = {
  errores?: Partial<Record<string, string>>;
  enviada?: boolean;
} | null;

const FALLO = "Ahora mismo no podemos recibirla. Vuelve a probar en un rato.";

/**
 * Va del navegador a la base de datos sin pasar por el servidor: así la base de datos sabe desde
 * dónde llega y, si alguien envía muchas seguidas, solo se frena a esa persona.
 */
export async function pedirAcceso(
  quien: "cliente" | "abogado",
  _anterior: EstadoSolicitud,
  formulario: FormData,
): Promise<EstadoSolicitud> {
  const datos = Object.fromEntries(formulario);
  const leidos =
    quien === "cliente"
      ? esquemaSolicitudCliente.safeParse(datos)
      : esquemaSolicitudAbogado.safeParse(datos);
  if (!leidos.success) return { errores: erroresPorCampo(leidos.error) };

  const { permiso, ...solicitud } = leidos.data;
  if (!permiso) return null;
  try {
    const respuesta = await fetch(`${supabaseUrl}/rest/v1/rpc/pedir_acceso`, {
      method: "POST",
      headers: { apikey: supabaseClave, "Content-Type": "application/json" },
      body: JSON.stringify({ para: quien, ...solicitud }),
    });
    if (respuesta.ok) return { enviada: true };
    const { code } = (await respuesta.json()) as { code?: string };
    return {
      errores: {
        general:
          code === "P0001"
            ? "Ya nos has enviado varias. Vuelve a probar dentro de una hora."
            : FALLO,
      },
    };
  } catch {
    return { errores: { general: FALLO } };
  }
}
