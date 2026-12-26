import type { Metadata } from "next";
import { Pagina } from "@/components/pagina";

export const metadata: Metadata = { title: "Expedientes" };

export default function ExpedientesPage() {
  return <Pagina titulo="Expedientes" vacio="Todavía no hay expedientes." />;
}
