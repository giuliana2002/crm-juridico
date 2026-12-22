import type { Metadata } from "next";
import { Pagina } from "@/components/pagina";

export const metadata: Metadata = { title: "Plazos" };

export default function PlazosPage() {
  return <Pagina titulo="Plazos" vacio="No hay plazos pendientes." />;
}
