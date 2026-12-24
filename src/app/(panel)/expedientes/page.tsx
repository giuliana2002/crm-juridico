import { Plus } from "lucide-react";
import type { Metadata, Route } from "next";
import Link from "next/link";
import { Pagina } from "@/components/pagina";
import { Button } from "@/components/ui/button";
import { Mesa } from "@/features/expedientes/carpetas";
import { EXPEDIENTES_POR_PAGINA, listarExpedientes } from "@/features/expedientes/datos";
import type { Estado } from "@/features/expedientes/validacion";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Expedientes" };

const filtros: Record<Estado, string> = {
  abierto: "Abiertos",
  cerrado: "Cerrados",
  archivado: "Archivados",
};

export default async function ExpedientesPage({ searchParams }: PageProps<"/expedientes">) {
  const parametros = await searchParams;
  const estado: Estado =
    parametros.estado === "cerrado" || parametros.estado === "archivado"
      ? parametros.estado
      : "abierto";
  const pagina = Math.min(Math.max(Number.parseInt(String(parametros.pagina), 10) || 1, 1), 10_000);
  const { expedientes, total } = await listarExpedientes(await crearClienteServidor(), {
    estado,
    pagina: pagina - 1,
  });
  const paginas = Math.ceil(total / EXPEDIENTES_POR_PAGINA);

  return (
    <Pagina
      oscura
      titulo="Expedientes"
      accion={
        <Button asChild variant="oro" size="xl" className="focus-visible:ring-white">
          <Link href="/expedientes/nuevo">
            <Plus aria-hidden className="size-5" />
            Nuevo expediente
          </Link>
        </Button>
      }
    >
      <nav aria-label="Estado de los expedientes" className="mb-7 flex flex-wrap gap-2">
        {Object.entries(filtros).map(([valor, nombre]) => (
          <Link
            key={valor}
            href={(valor === "abierto" ? "/expedientes" : `/expedientes?estado=${valor}`) as Route}
            aria-current={valor === estado ? "page" : undefined}
            className={cn(
              "flex h-11 items-center rounded-xl px-4 outline-offset-3 outline-sidebar-ring focus-visible:outline-3",
              valor === estado ? "bg-white text-foreground" : "bg-white/10 hover:bg-white/20",
            )}
          >
            {nombre}
          </Link>
        ))}
      </nav>
      {expedientes.length > 0 ? (
        <Mesa expedientes={expedientes} />
      ) : (
        <p className="text-lg">
          {estado === "abierto"
            ? "No hay expedientes abiertos. Crea uno con «Nuevo expediente»."
            : `No hay expedientes ${filtros[estado].toLowerCase()}.`}
        </p>
      )}
      {paginas > 1 && (
        <nav aria-label="Páginas" className="mt-6 flex items-center gap-5">
          {pagina > 1 && (
            <Link
              href={`/expedientes?estado=${estado}&pagina=${pagina - 1}` as Route}
              className="py-2 underline underline-offset-4"
            >
              Anterior
            </Link>
          )}
          <span>
            Página {pagina} de {paginas}
          </span>
          {pagina < paginas && (
            <Link
              href={`/expedientes?estado=${estado}&pagina=${pagina + 1}` as Route}
              className="py-2 underline underline-offset-4"
            >
              Siguiente
            </Link>
          )}
        </nav>
      )}
    </Pagina>
  );
}
