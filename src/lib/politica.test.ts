import { describe, expect, it } from "vitest";
import { politicaDeContenido } from "./politica";

describe("politicaDeContenido", () => {
  const politica = politicaDeContenido("abc", "https://datos.example.com/rest");

  it("solo ejecuta programas con el pase", () => {
    const programas = politica.split("; ").find((regla) => regla.startsWith("script-src"));
    expect(programas).toBe("script-src 'self' 'nonce-abc' 'strict-dynamic'");
  });

  it("solo habla con la aplicación y su base de datos", () => {
    expect(politica).toContain("connect-src 'self' https://datos.example.com;");
    expect(politica).toContain("form-action 'self'");
  });
});
