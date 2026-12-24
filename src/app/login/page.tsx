import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Marca } from "@/components/marca";
import { FondoAcceso } from "@/features/acceso/fondo-acceso";
import { FormularioAcceso } from "@/features/acceso/formulario-acceso";
import { buscarPerfil } from "@/features/acceso/perfil";

export const metadata: Metadata = { title: "Entrar" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (await buscarPerfil()) redirect("/");
  const { siguiente } = await searchParams;

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-[#030912] text-white">
      <FondoAcceso />
      <div className="relative px-5 py-7 md:px-11">
        <Marca />
      </div>
      <main className="relative grid flex-1 place-items-center px-4 pt-2 pb-16">
        <div className="cristal-acceso w-full max-w-2xl rounded-[2.125rem] px-6 py-10 sm:px-24 sm:py-14">
          <h1 className="mb-9 text-center font-titulo text-3xl leading-tight font-medium tracking-tight sm:text-4xl">
            Entra en tu despacho
          </h1>
          <FormularioAcceso siguiente={typeof siguiente === "string" ? siguiente : undefined} />
        </div>
      </main>
    </div>
  );
}
