import type { Metadata } from "next";
import { FormularioSolicitud } from "@/features/acceso/formulario-solicitud";
import { MarcoAcceso } from "@/features/acceso/marco";

export const metadata: Metadata = { title: "Pedir ayuda" };

export default async function PedirAccesoPage({ searchParams }: PageProps<"/pedir-acceso">) {
  const quien = (await searchParams).quien === "abogado" ? "abogado" : "cliente";

  return (
    <MarcoAcceso
      titulo={quien === "cliente" ? "Cuéntanos qué necesitas" : "Pide acceso al despacho"}
      texto={
        quien === "cliente"
          ? "Te llamamos nosotros. No hace falta crear una cuenta."
          : "Revisamos cada solicitud antes de dar acceso."
      }
    >
      <FormularioSolicitud key={quien} quien={quien} />
    </MarcoAcceso>
  );
}
