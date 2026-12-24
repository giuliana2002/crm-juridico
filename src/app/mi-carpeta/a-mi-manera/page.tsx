import type { Metadata } from "next";
import { obtenerPerfilCliente } from "@/features/acceso/perfil";
import { FormularioManera } from "@/features/personalizar/formulario-manera";

export const metadata: Metadata = { title: "A mi manera" };

export default async function AMiManeraPage() {
  const { nombre, trato, letra, fondo, avisarPor, color } = await obtenerPerfilCliente();

  return (
    <>
      <h1 className="font-titulo text-4xl leading-tight font-medium tracking-tight md:text-5xl">
        A mi manera
      </h1>
      <p className="mt-3 mb-8 text-lg text-[#d8dfeb]">Pon la página como te resulte más cómoda.</p>
      <FormularioManera
        nombre={nombre.split(" ")[0]}
        trato={trato}
        letra={letra}
        fondo={fondo}
        avisarPor={avisarPor}
        colorDespacho={color}
      />
    </>
  );
}
