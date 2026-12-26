import type { Metadata } from "next";
import { connection } from "next/server";
import { Pagina } from "@/components/pagina";
import { FormularioCliente } from "@/features/clientes/formulario-cliente";

export const metadata: Metadata = { title: "Nuevo cliente" };

export default async function NuevoClientePage() {
  await connection();
  return (
    <Pagina titulo="Nuevo cliente" formulario padre={{ href: "/clientes", nombre: "Clientes" }}>
      <FormularioCliente id={crypto.randomUUID()} />
    </Pagina>
  );
}
