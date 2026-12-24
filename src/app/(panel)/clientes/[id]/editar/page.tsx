import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pagina } from "@/components/pagina";
import { obtenerCliente } from "@/features/clientes/datos";
import { FormularioCliente } from "@/features/clientes/formulario-cliente";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export const metadata: Metadata = { title: "Editar cliente" };

export default async function EditarClientePage({ params }: PageProps<"/clientes/[id]/editar">) {
  const cliente = await obtenerCliente(await crearClienteServidor(), (await params).id);
  if (!cliente) notFound();

  return (
    <Pagina
      titulo={`Editar a ${cliente.nombre}`}
      formulario
      padre={{ href: `/clientes/${cliente.id}`, nombre: cliente.nombre }}
    >
      <FormularioCliente id={cliente.id} cliente={cliente} />
    </Pagina>
  );
}
