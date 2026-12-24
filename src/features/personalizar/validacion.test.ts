import { describe, expect, it } from "vitest";
import { esquemaDespacho, esquemaEspacio, esquemaManera } from "./validacion";

describe("personalización", () => {
  it("solo admite los fondos y los días que se ofrecen", () => {
    const espacio = { fondo: "vino", orden: "plazo", aviso_dias: "3" };
    expect(esquemaEspacio.parse(espacio)).toEqual({ ...espacio, aviso_dias: 3 });
    expect(esquemaEspacio.safeParse({ ...espacio, aviso_dias: "5" }).success).toBe(false);
    expect(esquemaEspacio.safeParse({ ...espacio, fondo: "rosa" }).success).toBe(false);
  });

  it("el despacho necesita un nombre", () => {
    expect(esquemaDespacho.safeParse({ nombre: " ", color: "noche" }).success).toBe(false);
  });

  it("el cliente puede dejarlo como lo tiene el despacho", () => {
    expect(esquemaManera.parse({ trato: " ", letra: "normal", fondo: "" })).toEqual({
      trato: null,
      letra: "normal",
      fondo: null,
      avisar_por: null,
    });
  });
});
