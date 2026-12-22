import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Marca } from "@/components/marca";
import { FormularioRegistro } from "@/features/acceso/formulario-registro";
import { buscarPerfil } from "@/features/acceso/perfil";

export const metadata: Metadata = { title: "Registra tu despacho" };

export default async function RegistroPage() {
  if (await buscarPerfil()) redirect("/");

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-7 bg-sidebar px-5 py-10">
      <Marca />
      <main className="w-full max-w-sm rounded-xl bg-card p-7">
        <h1 className="mb-6 text-2xl font-bold tracking-tight">Registra tu despacho</h1>
        <FormularioRegistro />
        <p className="mt-6">
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="font-semibold underline underline-offset-4">
            Entra
          </Link>
        </p>
      </main>
    </div>
  );
}
