import { describe, expect, it } from "vitest";
import { formatearFecha } from "./fechas";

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
