import type { Metadata } from "next";
import { obtenerPerfilCliente } from "@/features/acceso/perfil";
import { CambiarFoto } from "@/features/perfiles/cambiar-foto";
import { leerMiFicha } from "@/features/perfiles/datos";
import { FormularioFicha } from "@/features/perfiles/formulario-ficha";

export const metadata: Metadata = { title: "Mi perfil" };

export default async function MiPerfilPage() {
  const perfil = await obtenerPerfilCliente();
  const ficha = await leerMiFicha();

  return (
    <>
      <h1 className="font-titulo text-4xl leading-tight font-medium tracking-tight md:text-5xl">
        Mi perfil
      </h1>
      <p className="mt-3 text-lg text-[#d8dfeb]">
        Complétalo cuando puedas. Solo lo ve tu despacho.
      </p>
      <div className="hoja mt-8 max-w-3xl rounded-[1.75rem] p-5 text-foreground md:p-8">
        <CambiarFoto id={perfil.id} nombre={perfil.nombre} fotoEn={perfil.fotoEn} />
        <FormularioFicha nombre={perfil.nombre} ficha={ficha} />
      </div>
    </>
  );
}
