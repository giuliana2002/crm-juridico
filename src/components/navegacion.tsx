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

export function Navegacion({
  className,
  alNavegar,
}: {
  className?: string;
  alNavegar?: () => void;
}) {
  const ruta = usePathname();

  return (
    <nav aria-label="Principal" className={className}>
      <ul className="flex flex-col gap-1">
        {secciones.map(({ href, nombre, icono: Icono }) => {
          const activa = estaActiva(ruta, href);
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={alNavegar}
                aria-current={activa ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-l-lg px-4 outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset",
                  activa
                    ? "pestana bg-card font-semibold text-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent",
                )}
              >
                <Icono aria-hidden className={cn("size-5", activa && "text-primary")} />
                {nombre}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
