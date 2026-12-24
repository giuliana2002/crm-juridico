import type { Metadata } from "next";
import { Pagina } from "@/components/pagina";

export const metadata: Metadata = { title: "Expedientes" };

export default function ExpedientesPage() {
  return (
    <Pagina titulo="Expedientes">
      <p className="text-lg text-muted-foreground">Todavía no hay expedientes.</p>
    </Pagina>
  );
}
