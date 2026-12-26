import type { Metadata } from "next";
import { Pagina } from "@/components/pagina";

export const metadata: Metadata = { title: "Inicio" };

export default function InicioPage() {
  return <Pagina titulo="Inicio" vacio="Aquí verás los expedientes recientes y los próximos plazos." />;
}
