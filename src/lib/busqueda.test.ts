import { describe, expect, it } from "vitest";
import { normalizarBusqueda, terminosBusqueda } from "./busqueda";

describe("búsqueda", () => {
  it("ignora tildes, mayúsculas y espacios sobrantes", () => {
    expect(normalizarBusqueda("García ")).toBe("garcia");
    expect(normalizarBusqueda("  PEÑA   Núñez ")).toBe("pena nunez");
  });

  it("separa las palabras para encontrarlas en cualquier orden", () => {
    expect(terminosBusqueda("García  Ana")).toEqual(["garcia", "ana"]);
    expect(terminosBusqueda("   ")).toEqual([]);
  });

  it("junta los teléfonos y quita el prefijo de España", () => {
    expect(terminosBusqueda("612 34 56 78")).toEqual(["612345678"]);
    expect(terminosBusqueda("+34 612-345-678")).toEqual(["612345678"]);
    expect(terminosBusqueda("0034 612345678")).toEqual(["612345678"]);
  });

  it("entiende un NIF con guion y respeta los correos", () => {
    expect(terminosBusqueda("12.345.678-Z")).toEqual(["12345678z"]);
    expect(terminosBusqueda("ana.2@example.com")).toEqual(["ana.2@example.com"]);
  });
});
