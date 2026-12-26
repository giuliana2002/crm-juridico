import Link from "next/link";
import { Marca } from "@/components/marca";
import { FondoAcceso } from "./fondo-acceso";

/** Pantallas que se ven sin haber entrado. */
export function MarcoAcceso({
  titulo,
  texto,
  volver = true,
  children,
}: {
  titulo: string;
  texto?: string;
  volver?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-[#030912] text-white">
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
        <div className="cristal-acceso w-full max-w-2xl rounded-[2.125rem] px-6 py-10 sm:px-16 sm:py-12">
          <h1 className="text-center font-titulo text-3xl leading-tight font-medium tracking-tight text-balance sm:text-4xl">
            {titulo}
          </h1>
          {texto && <p className="mt-3 text-center text-lg text-balance text-[#d8dfeb]">{texto}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
