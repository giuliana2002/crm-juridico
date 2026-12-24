"use client";

import {
  CalendarClock,
  FileText,
  FolderClosed,
  House,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const secciones: { href: Route; nombre: string; icono: LucideIcon }[] = [
  { href: "/", nombre: "Inicio", icono: House },
  { href: "/clientes", nombre: "Clientes", icono: Users },
  { href: "/expedientes", nombre: "Expedientes", icono: FolderClosed },
  { href: "/documentos", nombre: "Documentos", icono: FileText },
  { href: "/plazos", nombre: "Plazos", icono: CalendarClock },
];

function estaActiva(ruta: string, href: string) {
  return href === "/" ? ruta === "/" : ruta === href || ruta.startsWith(`${href}/`);
}

export function Navegacion() {
  const ruta = usePathname();

  return (
    <nav
      aria-label="Principal"
      style={{ viewTransitionName: "menu" }}
      className="cristal fixed bottom-4 left-1/2 z-10 w-max max-w-[calc(100vw-1rem)] -translate-x-1/2 rounded-[1.625rem] p-1.5"
    >
      <ul className="deslizante relative flex gap-0.5 [--radio:1.125rem]">
        {secciones.map(({ href, nombre, icono: Icono }) => {
          const activa = estaActiva(ruta, href);
          return (
            <li key={href}>
              <Link
                href={href}
                transitionTypes={["seccion"]}
                aria-current={activa ? "page" : undefined}
                className={cn(
                  "relative flex h-14 flex-col items-center justify-center gap-1 rounded-[1.125rem] px-1.5 text-xs outline-none focus-visible:ring-3 focus-visible:ring-sidebar-ring sm:px-3 sm:text-sm",
                  activa ? "deslizante-activa text-foreground" : "text-white hover:bg-white/15",
                )}
              >
                <Icono aria-hidden className="size-5" />
                {nombre}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
