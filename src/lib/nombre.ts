/** Primeras letras de un nombre de persona. */
export function iniciales(nombre: string): string {
  const palabras = nombre.trim().split(/\s+/);
  return palabras
    .slice(0, 2)
    .map((palabra) => palabra.charAt(0).toUpperCase())
    .join("");
}

/** Las de un despacho, sin contar «y», «de»… */
export function siglas(nombre: string): string {
  const palabras = nombre
    .split(/\s+/)
    .filter((palabra) => !/^(y|e|&|de|del|la|las|los)$/i.test(palabra));
  return iniciales(palabras.join(" "));
}
