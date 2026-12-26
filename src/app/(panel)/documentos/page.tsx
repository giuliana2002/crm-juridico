import type { Metadata } from "next";
import { Pagina } from "@/components/pagina";

export const metadata: Metadata = { title: "Documentos" };

export default function DocumentosPage() {
  return <Pagina titulo="Documentos" vacio="Todavía no hay documentos." />;
}
