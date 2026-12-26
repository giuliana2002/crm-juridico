export function iniciales(nombre: string): string {
  const palabras = nombre.trim().split(/\s+/);
  return palabras
    .slice(0, 2)
    .map((palabra) => palabra.charAt(0).toUpperCase())
    .join("");
}

export function siglas(nombre: string): string {
  const palabras = nombre
    .split(/\s+/)
    .filter((palabra) => !/^(y|e|&|de|del|la|las|los)$/i.test(palabra));
  return iniciales(palabras.join(" "));
}
