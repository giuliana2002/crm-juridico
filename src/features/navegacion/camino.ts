export type Parada = {
  href: string;
  nombre: string;
  pestana?: string;
  formulario?: boolean;
};

const MAXIMO = 20;

function paso(href: string): string {
  const { pathname, searchParams } = new URL(href, "http://x");
  return [pathname, searchParams.get("parte"), searchParams.get("estado")].join("|");
}

const ruta = (href: string) => new URL(href, "http://x").pathname;

export function avanzar(camino: Parada[], actual: Parada): Parada[] {
  const visitada = camino.findIndex(({ href }) => paso(href) === paso(actual.href));
  if (visitada >= 0) return [...camino.slice(0, visitada), actual];

  const previas = camino.at(-1)?.formulario ? camino.slice(0, -1) : camino;
  const entrada = previas.findIndex(({ href }) => ruta(href) === ruta(actual.href));
  const base = entrada >= 0 ? previas.slice(0, entrada + 1) : previas;
  return [...base, actual].slice(-MAXIMO);
}

export function anterior(
  camino: Parada[],
  actual: Parada,
  padre: { href: string; nombre: string },
): { href: string; nombre: string } {
  const previa = avanzar(camino, actual).at(-2);
  if (!previa) return padre;
  const misma = ruta(previa.href) === ruta(actual.href);
  return { href: previa.href, nombre: (misma && previa.pestana) || previa.nombre };
}

const SECCIONES = ["/", "/clientes", "/expedientes", "/documentos", "/plazos"];

export function rastro(
  camino: Parada[],
  actual: Parada,
  padre: { href: string; nombre: string },
): { href: string; nombre: string }[] {
  if (SECCIONES.includes(ruta(actual.href))) return [];
  const previas = avanzar(camino, actual).filter(({ href }) => ruta(href) !== ruta(actual.href));
  if (previas.length === 0) return [padre];
  const seccion = previas.findLastIndex(({ href }) => SECCIONES.includes(ruta(href)));
  return previas
    .slice(Math.max(seccion, 0))
    .filter(({ href }, indice, todas) => ruta(href) !== ruta(todas[indice + 1]?.href ?? "/-"))
    .slice(-3);
}
