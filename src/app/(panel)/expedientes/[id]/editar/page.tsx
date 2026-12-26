import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pagina } from "@/components/pagina";
import { obtenerExpediente } from "@/features/expedientes/datos";
import { FormularioExpediente } from "@/features/expedientes/formulario-expediente";
import { hoy } from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export const metadata: Metadata = { title: "Editar expediente" };

export default async function EditarExpedientePage({
  params,
}: PageProps<"/expedientes/[id]/editar">) {
  const expediente = await obtenerExpediente(await crearClienteServidor(), (await params).id);
  if (!expediente) notFound();

  return (
    <Pagina
      titulo={`Editar ${expediente.referencia}`}
      formulario
      padre={{ href: `/expedientes/${expediente.id}`, nombre: expediente.titulo }}
    >
      <FormularioExpediente id={expediente.id} hoy={hoy()} clientes={{}} expediente={expediente} />
    </Pagina>
  );
}
