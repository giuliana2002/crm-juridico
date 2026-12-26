import { Building2, CircleUserRound, Palette, UserRoundCheck } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { SECCIONES, type Seccion } from "./secciones";

const PROPIAS: Seccion[] = [
  { href: "/perfil", nombre: "Perfil", icono: CircleUserRound },
  { href: "/espacio", nombre: "Personalizar", icono: Palette },
];
const ADMINISTRACION: Seccion[] = [
  { href: "/despacho", nombre: "Despacho", icono: Building2 },
  { href: "/accesos", nombre: "Accesos", icono: UserRoundCheck },
];

/** Todas las secciones a la vista, cada una con su icono. */
export function Lanzador({
  administracion,
  avisos,
}: {
  administracion: boolean;
  /** Lo que espera en cada sección, por su dirección. */
  avisos: Record<string, { cuantos: number; que: string }>;
}) {
  const secciones = [...SECCIONES, ...PROPIAS, ...(administracion ? ADMINISTRACION : [])];

  return (
    <nav aria-label="Secciones">
      <ul
        className={cn(
          "mx-auto grid grid-cols-3 gap-x-3 gap-y-7 sm:gap-x-8 sm:gap-y-9",
          administracion ? "max-w-3xl sm:grid-cols-4" : "max-w-xl",
        )}
      >
        {secciones.map(({ href, nombre, icono: Icono }) => {
          const aviso = avisos[href];
          return (
            <li key={href}>
              <Link
                href={href}
                transitionTypes={["seccion"]}
                className="group flex flex-col items-center gap-3 rounded-2xl text-center outline-offset-6 outline-sidebar-ring focus-visible:outline-3"
              >
                <span className="hoja relative grid size-20 place-items-center rounded-2xl text-primary transition-[translate] duration-200 group-hover:-translate-y-1 sm:size-24">
                  <Icono
                    aria-hidden
                    strokeWidth={1.6}
                    className="size-10 sm:size-12 [&>:nth-child(n+2)]:stroke-dorado"
                  />
                  {aviso && aviso.cuantos > 0 && (
                    <span
                      aria-hidden
                      className="oro absolute -top-2 -right-2 grid h-7 min-w-7 place-items-center rounded-full px-1.5 text-sm font-semibold"
                    >
                      {aviso.cuantos}
                    </span>
                  )}
                </span>
                <span className="leading-tight font-medium text-balance">
                  {nombre}
                  {aviso && aviso.cuantos > 0 && (
                    <span className="sr-only">
                      , {aviso.cuantos} {aviso.que}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
