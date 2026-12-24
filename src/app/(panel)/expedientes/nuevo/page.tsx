import type { Metadata } from "next";
import { Pagina } from "@/components/pagina";
import { nombresClientes } from "@/features/clientes/datos";
import { FormularioExpediente } from "@/features/expedientes/formulario-expediente";
import { hoy } from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export const metadata: Metadata = { title: "Nuevo expediente" };

export default async function NuevoExpedientePage({
  searchParams,
}: PageProps<"/expedientes/nuevo">) {
  const { cliente } = await searchParams;
  const clientes = await nombresClientes(await crearClienteServidor());

  return (
    <Pagina
      titulo="Nuevo expediente"
      formulario
      padre={{ href: "/expedientes", nombre: "Expedientes" }}
    >
      <FormularioExpediente
        id={crypto.randomUUID()}
        hoy={hoy()}
        clientes={clientes}
        clienteId={typeof cliente === "string" && cliente in clientes ? cliente : undefined}
      />
    </Pagina>
  );
}
