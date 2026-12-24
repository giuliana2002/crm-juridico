import type { Metadata } from "next";
import { Pagina } from "@/components/pagina";
import { obtenerPerfil } from "@/features/acceso/perfil";
import { Ajustes } from "@/features/personalizar/ajustes";
import { FormularioEspacio } from "@/features/personalizar/formulario-espacio";

export const metadata: Metadata = { title: "Mi espacio" };

export default async function EspacioPage() {
  const { papel, fondo, orden, avisoDias } = await obtenerPerfil();

  return (
    <Pagina titulo="Mi espacio" oscura>
      <Ajustes papel={papel} />
      <p className="mb-8 text-lg text-[#d8dfeb]">Solo cambia lo que ves tú.</p>
      <FormularioEspacio fondo={fondo ?? "noche"} orden={orden} avisoDias={avisoDias} />
    </Pagina>
  );
}
