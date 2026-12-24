import type { Metadata } from "next";
import { Pagina } from "@/components/pagina";

export const metadata: Metadata = { title: "Documentos" };

export default function DocumentosPage() {
  return (
    <Pagina titulo="Documentos">
      <p className="text-lg text-muted-foreground">Todavía no hay documentos.</p>
    </Pagina>
  );
}
