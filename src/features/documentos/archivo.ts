export const TAMANO_MAXIMO = 50 * 1024 * 1024;

export function errorArchivo({ size }: { size: number }): string | null {
  if (size === 0) return "El archivo está vacío.";
  if (size > TAMANO_MAXIMO) return "El archivo supera los 50 MB.";
  return null;
}

function extension(nombre: string): string {
  return /\.([a-z0-9]{1,8})$/i.exec(nombre)?.[1].toLowerCase() ?? "";
}

/** Quita lo que un nombre de archivo no puede llevar y lo acorta sin perder la extensión. */
export function limpiarNombre(nombre: string): string {
  const limpio =
    nombre
      .normalize("NFC")
      .replace(/[\p{Cc}\p{Cf}]/gu, "")
      .replace(/[/\\]/g, "-")
      .trim() || "Archivo";
  const letras = Array.from(limpio);
  if (letras.length <= 200) return limpio;
  const final = extension(limpio) ? `.${limpio.split(".").at(-1)}` : "";
  return letras.slice(0, 200 - final.length).join("") + final;
}

export type Vista = "pdf" | "imagen" | null;

/** Cómo se puede ver sin descargarlo. Lo decide la extensión, igual que `tipoMime`. */
export function vistaPrevia(nombre: string): Vista {
  const final = extension(nombre);
  if (final === "pdf") return "pdf";
  return ["png", "jpg", "jpeg", "webp", "gif"].includes(final) ? "imagen" : null;
}

export function tipoMime(nombre: string): string {
  const final = extension(nombre);
  if (final === "pdf") return "application/pdf";
  if (vistaPrevia(nombre)) return `image/${final === "jpg" ? "jpeg" : final}`;
  return "application/octet-stream";
}

const TIPOS: Record<string, string> = {
  pdf: "PDF",
  doc: "Word",
  docx: "Word",
  odt: "Texto",
  txt: "Texto",
  xls: "Excel",
  xlsx: "Excel",
  zip: "Comprimido",
};

export function nombreTipo(nombre: string): string {
  if (vistaPrevia(nombre) === "imagen") return "Imagen";
  const final = extension(nombre);
  return TIPOS[final] ?? (final ? final.toUpperCase() : "Archivo");
}

export function formatearTamano(bytes: number): string {
  const [valor, unidad] = bytes < 1024 * 1024 ? [bytes / 1024, "KB"] : [bytes / 1024 / 1024, "MB"];
  const cifra = valor.toLocaleString("es-ES", { maximumFractionDigits: unidad === "MB" ? 1 : 0 });
  return `${cifra === "0" ? "1" : cifra} ${unidad}`;
}
