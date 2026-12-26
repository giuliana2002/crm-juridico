import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FormularioAcceso } from "@/features/acceso/formulario-acceso";
import { MarcoAcceso } from "@/features/acceso/marco";
import { buscarPerfil } from "@/features/acceso/perfil";
import { faltaSegundoPaso } from "@/features/acceso/segundo-paso";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export const metadata: Metadata = { title: "Entrar" };

const AVISOS: Record<string, string> = {
  confirmado: "Tu correo está confirmado. Entra con tu contraseña.",
  caducado: "Ese enlace ya no vale. Si tu correo está confirmado, entra con tu contraseña.",
};

const ENLACE =
  "grid min-h-12 place-items-center rounded-2xl border border-white/45 px-1 text-center text-sm font-medium tracking-tight outline-offset-3 outline-sidebar-ring transition-colors hover:bg-white/10 focus-visible:outline-3";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (await buscarPerfil()) redirect("/");
  if (await faltaSegundoPaso(await crearClienteServidor())) redirect("/segundo-paso");
  const { siguiente, correo } = await searchParams;
  const aviso = typeof correo === "string" && Object.hasOwn(AVISOS, correo) ? AVISOS[correo] : null;

  return (
    <MarcoAcceso titulo="Entra en tu despacho" volver={false} estrecho>
      <div>
        {aviso && (
          <p role="status" className="mb-6 rounded-2xl bg-white/12 px-5 py-4 text-lg">
            {aviso}
          </p>
        )}
        <FormularioAcceso siguiente={typeof siguiente === "string" ? siguiente : undefined} />
        <div className="mt-6 grid gap-3 border-t border-white/25 pt-5 sm:grid-cols-2">
          <Link href="/registro" className={ENLACE}>
            Tengo un código
          </Link>
          <Link href="/pedir-acceso" className={ENLACE}>
            Necesito un abogado
          </Link>
        </div>
      </div>
    </MarcoAcceso>
  );
}
