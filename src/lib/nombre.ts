export function iniciales(nombre: string): string {
  const palabras = nombre.trim().split(/\s+/);
  return palabras
    .slice(0, 2)
    .map((palabra) => palabra.charAt(0).toUpperCase())
    .join("");
}
