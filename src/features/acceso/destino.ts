const BASE = "http://interno.invalid";

/** Página a la que ir tras entrar. Nunca sale de la aplicación, venga lo que venga en la dirección. */
export function destinoSeguro(valor: unknown): string {
  if (typeof valor !== "string" || !valor.startsWith("/")) return "/";
  const destino = URL.parse(valor, BASE);
  if (!destino || destino.origin !== BASE) return "/";
  // `/.//otra.web` se normaliza a `//otra.web`, que el navegador entiende como otra web.
  if (destino.pathname.startsWith("//") || destino.pathname === "/login") return "/";
  return destino.pathname + destino.search;
}
