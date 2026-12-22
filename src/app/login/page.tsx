import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Marca } from "@/components/marca";
import { FormularioAcceso } from "@/features/acceso/formulario-acceso";
import { buscarPerfil } from "@/features/acceso/perfil";

export const metadata: Metadata = { title: "Entrar" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (await buscarPerfil()) redirect("/");
  const { siguiente } = await searchParams;

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-7 bg-sidebar px-5 py-10">
      <Marca />
      <main className="w-full max-w-sm rounded-xl bg-card p-7">
        <h1 className="mb-6 text-2xl font-bold tracking-tight">Entra en tu despacho</h1>
        <FormularioAcceso siguiente={typeof siguiente === "string" ? siguiente : undefined} />
        <p className="mt-6">
          ¿Aún no tienes cuenta?{" "}
          <Link href="/registro" className="font-semibold underline underline-offset-4">
            Registra tu despacho
          </Link>
        </p>
      </main>
    </div>
  );
}
