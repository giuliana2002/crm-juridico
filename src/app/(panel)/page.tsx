import type { Metadata } from "next";
import { Pagina } from "@/components/pagina";

export const metadata: Metadata = { title: "Inicio" };

export default function InicioPage() {
  return (
    <Pagina titulo="Inicio">
      <p className="text-lg text-muted-foreground">Aquí verás los expedientes recientes y los próximos plazos.</p>
    </Pagina>
  );
}
