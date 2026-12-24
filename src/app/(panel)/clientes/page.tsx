import type { Metadata } from "next";
import { Pagina } from "@/components/pagina";

export const metadata: Metadata = { title: "Clientes" };

export default function ClientesPage() {
  return (
    <Pagina titulo="Clientes">
      <p className="text-lg text-muted-foreground">Todavía no hay clientes.</p>
    </Pagina>
  );
}
