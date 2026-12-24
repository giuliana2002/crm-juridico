import type { Route } from "next";
import Link from "next/link";

/** `parametros` son los filtros que se conservan al cambiar de página. */
export function Paginacion({
  ruta,
  parametros = {},
  pagina,
  paginas,
}: {
  ruta: string;
  parametros?: Record<string, string>;
  pagina: number;
  paginas: number;
}) {
  if (paginas <= 1) return null;

  function enlace(numero: number) {
    const consulta = new URLSearchParams(parametros);
    if (numero > 1) consulta.set("pagina", String(numero));
    return `${ruta}?${consulta}` as Route;
  }

  return (
    <nav aria-label="Páginas" className="mt-6 flex items-center gap-5">
      {pagina > 1 && (
        <Link href={enlace(pagina - 1)} className="py-2 underline underline-offset-4">
          Anterior
        </Link>
      )}
      <span>
        Página {pagina} de {paginas}
      </span>
      {pagina < paginas && (
        <Link href={enlace(pagina + 1)} className="py-2 underline underline-offset-4">
          Siguiente
        </Link>
      )}
    </nav>
  );
}

/** Primer valor de un parámetro de la dirección, o vacío. */
export function primero(valor: string | string[] | undefined): string {
  return (Array.isArray(valor) ? valor[0] : valor) ?? "";
}

export function leerPagina(valor: string | string[] | undefined): number {
  return Math.min(Math.max(Number.parseInt(primero(valor), 10) || 1, 1), 10_000);
}
