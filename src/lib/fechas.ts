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

/** Días de calendario que faltan en España; negativo si la fecha ya pasó. */
export function diasHasta(fecha: string, ahora = new Date()): number {
  return Math.round((Date.parse(fecha) - Date.parse(hoy(ahora))) / 86_400_000);
}

export function sumarDias(fecha: string, dias: number): string {
  return new Date(Date.parse(fecha) + dias * 86_400_000).toISOString().slice(0, 10);
}

export type EstadoPlazo = "vencido" | "hoy" | "proximo" | "futuro";

/** «Próximo» son los siete días siguientes. */
export function estadoPlazo(fecha: string, ahora = new Date()): EstadoPlazo {
  const dias = diasHasta(fecha, ahora);
  if (dias < 0) return "vencido";
  if (dias === 0) return "hoy";
  return dias <= 7 ? "proximo" : "futuro";
}

/** «Hoy», «Mañana», «En 5 días», «Venció ayer»… */
export function cuandoEs(fecha: string, ahora = new Date()): string {
  const dias = diasHasta(fecha, ahora);
  if (dias === 0) return "Hoy";
  if (dias === 1) return "Mañana";
  if (dias === -1) return "Venció ayer";
  return dias > 0 ? `En ${dias} días` : `Venció hace ${-dias} días`;
}
