const formatoFecha = new Intl.DateTimeFormat("es-ES", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Europe/Madrid",
});

const formatoIso = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Madrid" });

/** Día de hoy en España, como `2026-12-30`. */
export function hoy(ahora = new Date()): string {
  return formatoIso.format(ahora);
}

const formatoHora = new Intl.DateTimeFormat("es-ES", {
  hour: "numeric",
  hourCycle: "h23",
  timeZone: "Europe/Madrid",
});

export function saludo(ahora = new Date()): string {
  const hora = Number.parseInt(formatoHora.format(ahora), 10);
  if (hora >= 6 && hora < 14) return "Buenos días";
  return hora >= 14 && hora < 21 ? "Buenas tardes" : "Buenas noches";
}

/** Acepta una fecha (`2026-12-30`) o una fecha con hora y devuelve `30/12/2026`. */
export function formatearFecha(iso: string): string {
  return formatoFecha.format(new Date(iso));
}
