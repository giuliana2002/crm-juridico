import type { Metadata } from "next";
import Link from "next/link";
import { Cuenta } from "@/components/cuenta";
import { Marca } from "@/components/marca";
import { obtenerPerfil } from "@/features/acceso/perfil";
import { CampoBusqueda } from "@/features/busqueda/campo";
import { Mesa } from "@/features/expedientes/carpetas";
import { listarExpedientes } from "@/features/expedientes/datos";
import { saludo } from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export const metadata: Metadata = { title: "Inicio" };

const EN_LA_MESA = 5;

export default async function InicioPage() {
  const [perfil, { expedientes, total }] = await Promise.all([
    obtenerPerfil(),
    listarExpedientes(await crearClienteServidor(), { estado: "abierto" }),
  ]);

  return (
    <main id="contenido" tabIndex={-1} className="flex min-h-dvh flex-wrap outline-none">
      <div className="flex min-w-0 flex-[1_1_26rem] flex-col gap-10 px-5 pt-7 pb-14 md:px-12">
        <header className="flex items-center justify-between gap-4">
          <Marca />
          <Cuenta perfil={perfil} />
        </header>
        <h1 className="mt-2 font-titulo text-4xl leading-tight font-medium tracking-tight text-balance wrap-anywhere md:text-5xl">
          {saludo()}, {perfil.nombre.split(" ")[0]}.{" "}
          <span className="block">
            {total === 0
              ? "No hay asuntos abiertos."
              : `Hay ${total} ${total === 1 ? "asunto abierto" : "asuntos abiertos"}.`}
          </span>
        </h1>
        <CampoBusqueda etiqueta="¿Quién ha llamado? ¿Qué necesitas?" />
      </div>
      <section
        aria-labelledby="mesa"
        className="noche min-w-0 flex-[1.18_1_32rem] px-4 pt-8 pb-36 text-white max-md:basis-full md:px-12"
      >
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 id="mesa" className="font-titulo text-2xl font-medium">
            Sobre la mesa
          </h2>
          <Link
            href="/expedientes"
            className="rounded-sm underline underline-offset-4 outline-offset-3 outline-sidebar-ring focus-visible:outline-3"
          >
            Ver todos
          </Link>
        </div>
        {expedientes.length > 0 ? (
          <Mesa expedientes={expedientes.slice(0, EN_LA_MESA)} />
        ) : (
          <p className="text-lg">
            Aquí aparecerán los últimos expedientes con movimiento.{" "}
            <Link href="/expedientes/nuevo" className="underline underline-offset-4">
              Crear un expediente
            </Link>
          </p>
        )}
      </section>
    </main>
  );
}
