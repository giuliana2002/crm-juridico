import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Buscador } from "@/components/buscador";
import { leerPagina, Paginacion, primero } from "@/components/paginacion";
import { Pagina } from "@/components/pagina";
import { Button } from "@/components/ui/button";
import { buscarClientes, CLIENTES_POR_PAGINA, type ResumenCliente } from "@/features/clientes/datos";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export const metadata: Metadata = { title: "Clientes" };

export default async function ClientesPage({ searchParams }: PageProps<"/clientes">) {
  const parametros = await searchParams;
  const texto = primero(parametros.q).slice(0, 200);
  const pagina = leerPagina(parametros.pagina);
  const { clientes, total } = await buscarClientes(await crearClienteServidor(), texto, pagina - 1);
  const paginas = Math.ceil(total / CLIENTES_POR_PAGINA);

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
      <Buscador
        ruta="/clientes"
        etiqueta="¿Quién ha llamado?"
        ejemplo="Nombre, NIF, teléfono o correo"
        texto={texto}
      />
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
      <Paginacion ruta="/clientes" parametros={texto ? { q: texto } : {}} pagina={pagina} paginas={paginas} />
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
