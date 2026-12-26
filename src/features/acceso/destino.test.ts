import { describe, expect, it } from "vitest";
import { destinoSeguro } from "./destino";

describe("destinoSeguro", () => {
  it("conserva una página de la aplicación", () => {
    expect(destinoSeguro("/expedientes/3?ver=todo")).toBe("/expedientes/3?ver=todo");
  });

  it.each([null, "", "https://malo.example", "//malo.example", "/\\malo.example", "/\t/malo.example", "/.//malo.example", "/login"])(
    "lleva a Inicio con %j",
    (valor) => expect(destinoSeguro(valor)).toBe("/"),
  );
});
