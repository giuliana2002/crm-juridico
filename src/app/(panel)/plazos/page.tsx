import type { Metadata } from "next";
import { Pagina } from "@/components/pagina";

export const metadata: Metadata = { title: "Plazos" };

export default function PlazosPage() {
  return (
    <Pagina titulo="Plazos">
      <p className="text-lg text-muted-foreground">No hay plazos pendientes.</p>
    </Pagina>
  );
}
