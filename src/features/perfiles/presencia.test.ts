import { describe, expect, it } from "vitest";
import { explicarPresencia, presenciaActual } from "./presencia";

describe("presencia", () => {
  const ahora = new Date("2026-12-24T10:00:00Z");

  it("las vacaciones acaban solas el día de la vuelta", () => {
    expect(presenciaActual("vacaciones", "2026-12-25", ahora)).toBe("vacaciones");
    expect(presenciaActual("vacaciones", "2026-12-24", ahora)).toBe("en_linea");
    expect(presenciaActual("no_disponible", "2026-12-20", ahora)).toBe("no_disponible");
  });

  it("dice cuándo vuelve y quién atiende", () => {
    expect(explicarPresencia("vacaciones", "2027-01-11", "Daniel Ortiz")).toBe(
      "Vuelve el 11/01/2027. Mientras, te atiende Daniel Ortiz.",
    );
    expect(explicarPresencia("vacaciones", "2027-01-11", null)).toBe("Vuelve el 11/01/2027.");
  });
});
