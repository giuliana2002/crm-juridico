import { formatearFecha, hoy } from "@/lib/fechas";

export const PRESENCIAS = {
  en_linea: "En línea",
  no_disponible: "No disponible",
  vacaciones: "De vacaciones",
};
export type Presencia = keyof typeof PRESENCIAS;

export const COLOR_PRESENCIA: Record<Presencia, string> = {
  en_linea: "bg-[#1b8f61]",
  no_disponible: "bg-[#66738a]",
  vacaciones: "bg-[#b9790c]",
};

/** El día que vuelve, deja de estar de vacaciones sin tener que cambiarlo a mano. */
export function presenciaActual(
  presencia: Presencia,
  vuelta: string | null,
  ahora = new Date(),
): Presencia {
  return presencia === "vacaciones" && vuelta && vuelta <= hoy(ahora) ? "en_linea" : presencia;
}

/** Lo que lee un cliente junto al estado. */
export function explicarPresencia(
  presencia: Presencia,
  vuelta: string | null,
  suplente: string | null,
): string {
  if (presencia === "en_linea") return "Puedes llamar ahora.";
  if (presencia === "no_disponible") return "Ahora no puede atenderte. Prueba más tarde.";
  const regreso = vuelta ? `Vuelve el ${formatearFecha(vuelta)}.` : "";
  return suplente ? `${regreso} Mientras, te atiende ${suplente}.`.trim() : regreso;
}
