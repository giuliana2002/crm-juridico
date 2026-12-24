"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const PAGINAS = [
  { href: "/mi-carpeta", nombre: "Mi carpeta" },
  { href: "/mi-carpeta/perfil", nombre: "Mi perfil" },
] as const;

export function MenuCliente() {
  const actual = usePathname();
  return (
    <nav aria-label="Tu cuenta" className="mt-9 flex flex-wrap gap-2">
      {PAGINAS.map(({ href, nombre }) => (
        <Link
          key={href}
          href={href}
          aria-current={actual === href ? "page" : undefined}
          className="flex min-h-12 items-center rounded-2xl bg-white/13 px-5 text-lg font-medium outline-offset-3 outline-sidebar-ring transition-colors hover:bg-white/22 focus-visible:outline-3 aria-[current=page]:bg-white aria-[current=page]:text-foreground"
        >
          {nombre}
        </Link>
      ))}
    </nav>
  );
}
