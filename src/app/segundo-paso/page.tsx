import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { salir } from "@/features/acceso/acciones";
import { FormularioCodigo } from "@/features/acceso/formulario-codigo";
import { MarcoAcceso } from "@/features/acceso/marco";
import { faltaSegundoPaso } from "@/features/acceso/segundo-paso";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export const metadata: Metadata = { title: "Segundo paso" };

export default async function SegundoPasoPage({ searchParams }: PageProps<"/segundo-paso">) {
  if (!(await faltaSegundoPaso(await crearClienteServidor()))) redirect("/");
  const { siguiente } = await searchParams;

  return (
    <MarcoAcceso
      titulo="Escribe el código de tu móvil"
      texto="Abre tu aplicación de códigos y copia las seis cifras de CRM jurídico."
      volver={false}
      estrecho
    >
      <FormularioCodigo siguiente={typeof siguiente === "string" ? siguiente : undefined} />
      <form action={salir} className="mt-6 border-t border-white/25 pt-5 text-center">
        <button className="min-h-11 rounded-sm underline underline-offset-4 outline-offset-3 outline-sidebar-ring focus-visible:outline-3">
          Entrar con otra cuenta
        </button>
      </form>
    </MarcoAcceso>
  );
}
