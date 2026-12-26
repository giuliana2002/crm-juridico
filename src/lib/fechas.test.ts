import { describe, expect, it } from "vitest";
import { cuandoEs, diasHasta, estadoPlazo, formatearFecha, hoy, saludo, sumarDias } from "./fechas";

describe("formatearFecha", () => {
  it("escribe el día y el mes con dos cifras", () => {
    expect(formatearFecha("2026-12-30")).toBe("30/12/2026");
    expect(formatearFecha("2027-01-05")).toBe("05/01/2027");
  });

  it("usa el día de España cuando recibe una hora", () => {
    expect(formatearFecha("2026-12-27T23:30:00Z")).toBe("28/12/2026");
    expect(formatearFecha("2026-07-01T22:30:00Z")).toBe("02/07/2026");
  });
});

it("hoy es el día de España, no el del servidor", () => {
  expect(hoy(new Date("2026-12-27T23:30:00Z"))).toBe("2026-12-28");
  expect(hoy(new Date("2026-12-28T10:00:00Z"))).toBe("2026-12-28");
});

it("saluda según la hora de España", () => {
  expect(saludo(new Date("2026-12-28T08:00:00Z"))).toBe("Buenos días");
  expect(saludo(new Date("2026-12-28T13:00:00Z"))).toBe("Buenas tardes");
  expect(saludo(new Date("2026-12-28T20:00:00Z"))).toBe("Buenas noches");
  expect(saludo(new Date("2026-12-28T23:30:00Z"))).toBe("Buenas noches");
});

describe("plazos", () => {
  const plazo = "2026-12-28";

  it.each([
    ["2026-12-20T12:00:00Z", "futuro", "En 8 días"],
    ["2026-12-21T12:00:00Z", "proximo", "En 7 días"],
    // A las 23:29 UTC del 26 ya es día 27 en España.
    ["2026-12-26T23:29:00Z", "proximo", "Mañana"],
    ["2026-12-27T23:30:00Z", "hoy", "Hoy"],
    ["2026-12-28T22:59:00Z", "hoy", "Hoy"],
    ["2026-12-28T23:30:00Z", "vencido", "Venció ayer"],
    ["2026-12-31T12:00:00Z", "vencido", "Venció hace 3 días"],
  ])("a las %s el plazo está %s", (ahora, estado, texto) => {
    expect(estadoPlazo(plazo, new Date(ahora))).toBe(estado);
    expect(cuandoEs(plazo, new Date(ahora))).toBe(texto);
  });

  it("cuenta bien los días al cambiar la hora y de año", () => {
    expect(diasHasta("2027-03-29", new Date("2027-03-27T12:00:00Z"))).toBe(2);
    expect(sumarDias("2026-12-30", 3)).toBe("2027-01-02");
  });
});
