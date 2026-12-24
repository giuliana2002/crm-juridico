import { describe, expect, it } from "vitest";
import {
  errorArchivo,
  formatearTamano,
  limpiarNombre,
  nombreTipo,
  TAMANO_MAXIMO,
  tipoMime,
  vistaPrevia,
} from "./archivo";

describe("archivos", () => {
  it("admite hasta 50 MB y rechaza los vacíos", () => {
    expect(errorArchivo({ size: TAMANO_MAXIMO })).toBeNull();
    expect(errorArchivo({ size: TAMANO_MAXIMO + 1 })).toBe("El archivo supera los 50 MB.");
    expect(errorArchivo({ size: 0 })).toBe("El archivo está vacío.");
  });

  it("conserva el nombre original y solo quita lo que da problemas", () => {
    expect(limpiarNombre("Demanda nº 1 #final.pdf")).toBe("Demanda nº 1 #final.pdf");
    expect(limpiarNombre("../../a\\b\n.pdf")).toBe("..-..-a-b.pdf");
    // Los Mac separan la tilde de la letra.
    expect(limpiarNombre("No\u0301mina.pdf")).toBe("Nómina.pdf");
    expect(limpiarNombre("  ")).toBe("Archivo");
  });

  it("acorta los nombres largos sin perder la extensión", () => {
    const corto = limpiarNombre(`${"a".repeat(300)}.pdf`);
    expect(corto).toHaveLength(200);
    expect(corto.endsWith(".pdf")).toBe(true);
  });

  it("solo enseña PDF e imágenes; una página web nunca", () => {
    expect(vistaPrevia("carta.PDF")).toBe("pdf");
    expect(vistaPrevia("foto.jpg")).toBe("imagen");
    expect(vistaPrevia("pagina.html")).toBeNull();
    expect(vistaPrevia("dibujo.svg")).toBeNull();
    expect(tipoMime("pagina.html")).toBe("application/octet-stream");
    expect(tipoMime("foto.JPG")).toBe("image/jpeg");
  });

  it("nombra el tipo y el tamaño para una persona", () => {
    expect(nombreTipo("Demanda.docx")).toBe("Word");
    expect(nombreTipo("sin extensión")).toBe("Archivo");
    expect(formatearTamano(300)).toBe("1 KB");
    expect(formatearTamano(2.5 * 1024 * 1024)).toBe("2,5 MB");
  });
});
