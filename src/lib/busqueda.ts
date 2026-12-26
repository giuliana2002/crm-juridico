/** Debe dar el mismo resultado que `privado.normalizar_busqueda` en la base de datos. */
export function normalizarBusqueda(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Deja solo las cifras de un teléfono, sin el prefijo de España. */
export function normalizarTelefono(telefono: string): string {
  return telefono.replace(/\D/g, "").replace(/^(?:00)?34(?=\d{9}$)/, "");
}

/** Palabras que deben aparecer todas, en cualquier orden. */
export function terminosBusqueda(texto: string): string[] {
  const limpio = normalizarBusqueda(texto);
  if (/^[+\d][\d\s.()-]*$/.test(limpio)) return [normalizarTelefono(limpio)].filter(Boolean);

  return limpio
    .split(" ")
    .map((palabra) =>
      /\d/.test(palabra) && !palabra.includes("@") ? palabra.replace(/[.-]/g, "") : palabra,
    )
    .filter(Boolean);
}
