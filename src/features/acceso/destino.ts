const BASE = "http://interno.invalid";

export function destinoSeguro(valor: unknown): string {
  if (typeof valor !== "string" || !valor.startsWith("/")) return "/";
  const destino = URL.parse(valor, BASE);
  if (!destino || destino.origin !== BASE) return "/";
  if (destino.pathname.startsWith("//") || destino.pathname === "/login") return "/";
  return destino.pathname + destino.search;
}
