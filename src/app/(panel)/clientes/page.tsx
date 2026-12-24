import { Plus } from "lucide-react";
import type { Metadata, Route } from "next";
import Link from "next/link";
import { Pagina } from "@/components/pagina";
import { Button } from "@/components/ui/button";
import { BuscadorClientes } from "@/features/clientes/buscador";
import { buscarClientes, CLIENTES_POR_PAGINA, type ResumenCliente } from "@/features/clientes/datos";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export const metadata: Metadata = { title: "Clientes" };

function primero(valor: string | string[] | undefined) {
  return (Array.isArray(valor) ? valor[0] : valor) ?? "";
}

export default async function ClientesPage({ searchParams }: PageProps<"/clientes">) {
  const parametros = await searchParams;
  const texto = primero(parametros.q).slice(0, 200);
  const pagina = Math.min(Math.max(Number.parseInt(primero(parametros.pagina), 10) || 1, 1), 10_000);
  const { clientes, total } = await buscarClientes(await crearClienteServidor(), texto, pagina - 1);
  const paginas = Math.ceil(total / CLIENTES_POR_PAGINA);

  function enlace(numero: number) {
    const consulta = new URLSearchParams(texto ? { q: texto } : {});
    if (numero > 1) consulta.set("pagina", String(numero));
    return `/clientes?${consulta}` as Route;
  }

  return (
    <Pagina
      titulo="Clientes"
      accion={
        <Button asChild variant="oro" size="xl">
          <Link href="/clientes/nuevo">
            <Plus aria-hidden className="size-5" />
            Nuevo cliente
          </Link>
        </Button>
      }
    >
      <BuscadorClientes texto={texto} />
      <p role="status" className="mt-6 text-muted-foreground">
        {total === 1 ? "1 cliente" : `${total} clientes`}
      </p>
      {clientes.length > 0 ? (
        <ul className="mt-3 grid gap-3">
          {clientes.map((cliente) => (
            <Fila key={cliente.id} cliente={cliente} />
          ))}
        </ul>
      ) : (
        <p className="mt-3 max-w-prose text-lg">
          {texto
            ? `Nadie coincide con «${texto}». Prueba con un solo apellido o con el teléfono.`
            : "Todavía no hay clientes. Crea el primero con «Nuevo cliente»."}
        </p>
      )}
      {paginas > 1 && (
        <nav aria-label="Páginas" className="mt-6 flex items-center gap-5">
          {pagina > 1 && (
            <Link href={enlace(pagina - 1)} className="py-2 underline underline-offset-4">
              Anterior
            </Link>
          )}
          <span className="text-muted-foreground">
            Página {pagina} de {paginas}
          </span>
          {pagina < paginas && (
            <Link href={enlace(pagina + 1)} className="py-2 underline underline-offset-4">
              Siguiente
            </Link>
          )}
        </nav>
      )}
    </Pagina>
  );
}

function Fila({ cliente }: { cliente: ResumenCliente }) {
  return (
    <li>
      <Link
        href={`/clientes/${cliente.id}`}
        className="hoja grid gap-x-6 gap-y-1 rounded-2xl px-5 py-4 outline-offset-3 transition-transform hover:-translate-y-0.5 focus-visible:outline-3 md:grid-cols-[1.6fr_1fr_1fr] md:items-center"
      >
        <span className="font-titulo text-xl font-medium wrap-anywhere">
          {cliente.nombre}
          {cliente.estado !== "activo" && (
            <span className="ml-3 inline-block rounded-lg bg-secondary px-2.5 py-0.5 align-middle font-sans text-sm">
              {cliente.estado === "potencial" ? "Potencial" : "Inactivo"}
            </span>
          )}
        </span>
        <span>{cliente.telefono ?? cliente.email ?? "Sin contacto"}</span>
        <span className="text-muted-foreground">{cliente.nif ?? "Sin NIF"}</span>
      </Link>
    </li>
  );
}
