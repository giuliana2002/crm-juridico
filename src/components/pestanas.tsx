"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** Pestañas entre pantallas que van juntas, sobre fondo oscuro. */
export function Pestanas({
  etiqueta,
  paginas,
  className = "",
}: {
  etiqueta: string;
  paginas: { href: Route; nombre: string }[];
  className?: string;
}) {
  const actual = usePathname();
  return (
    <nav aria-label={etiqueta} className={`flex flex-wrap gap-2 ${className}`}>
      {paginas.map(({ href, nombre }) => (
        <Link
          key={href}
          href={href}
          transitionTypes={["seccion"]}
          aria-current={actual === href ? "page" : undefined}
          className="flex min-h-12 items-center rounded-2xl bg-white/13 px-5 text-lg font-medium outline-offset-3 outline-sidebar-ring transition-colors hover:bg-white/22 focus-visible:outline-3 aria-[current=page]:bg-white aria-[current=page]:text-foreground"
        >
          {nombre}
        </Link>
      ))}
    </nav>
  );
}
