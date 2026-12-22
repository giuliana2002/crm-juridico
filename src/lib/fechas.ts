const formatoFecha = new Intl.DateTimeFormat("es-ES", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Europe/Madrid",
});

/** Acepta una fecha (`2026-12-30`) o una fecha con hora y devuelve `30/12/2026`. */
export function formatearFecha(iso: string): string {
  return formatoFecha.format(new Date(iso));
}
