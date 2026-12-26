import Link from "next/link";
import { Marca } from "@/components/marca";
import { cn } from "@/lib/utils";
import { FondoAcceso } from "./fondo-acceso";

/** Pantallas que se ven sin haber entrado. */
export function MarcoAcceso({
  titulo,
  texto,
  volver = true,
  estrecho = false,
  children,
}: {
  titulo: string;
  texto?: string;
  volver?: boolean;
  /** Para los formularios de dos o tres campos. */
  estrecho?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-velo text-white">
      <FondoAcceso />
      <div className="relative flex items-center justify-between gap-4 px-5 py-7 md:px-11">
        <Marca />
        {volver && (
          <Link
            href="/login"
            className="flex min-h-11 items-center rounded-lg text-right underline underline-offset-4 outline-offset-3 outline-sidebar-ring focus-visible:outline-3"
          >
            Ya tengo cuenta
          </Link>
        )}
      </div>
      <main className="relative grid flex-1 place-items-center px-4 pt-2 pb-16">
        <div
          className={cn(
            "cristal-acceso relative w-full rounded-[1.75rem] px-6 py-8 sm:px-8",
            estrecho ? "max-w-96" : "max-w-xl",
          )}
        >
          <h1 className="text-center font-titulo text-2xl leading-tight font-medium tracking-tight text-balance sm:text-3xl">
            {titulo}
          </h1>
          {texto && <p className="mt-3 text-center text-lg text-balance text-suave">{texto}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </main>
    </div>
  );
}
