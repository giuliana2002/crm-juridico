import { describe, expect, it } from "vitest";
import { normalizarNif, validarNif } from "./nif";

describe("NIF", () => {
  it("se guarda sin espacios, puntos ni guiones y en mayúsculas", () => {
    expect(normalizarNif(" 12.345.678-z ")).toBe("12345678Z");
  });

  it.each(["12345678Z", "12345678-z", "X1234567L", "Y0000000Z", "A58818501", "B12345674", "Q2826000H"])(
    "%s es válido",
    (nif) => expect(validarNif(nif)).toBe(true),
  );

  it.each(["", "12345678A", "X1234567A", "A58818502", "Q28260008", "1234567Z", "I12345678", "hola"])(
    "%j no es válido",
    (nif) => expect(validarNif(nif)).toBe(false),
  );
});
