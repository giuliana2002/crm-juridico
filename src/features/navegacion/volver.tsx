"use client";

import { ChevronLeft } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { anterior, avanzar, rastro, type Parada } from "./camino";

const CLAVE = "camino";
const CAMBIO = "camino-cambiado";

function leer(): string {
  try {
    return sessionStorage.getItem(CLAVE) ?? "[]";
  } catch {
    return "[]";
  }
}

function guardar(camino: Parada[]) {
  try {
    sessionStorage.setItem(CLAVE, JSON.stringify(camino));
  } catch {
    // Sin almacén, «Volver» lleva a la pantalla de la que cuelga esta.
  }
  window.dispatchEvent(new Event(CAMBIO));
}

function suscribir(avisar: () => void) {
  window.addEventListener(CAMBIO, avisar);
  return () => window.removeEventListener(CAMBIO, avisar);
}

function interpretar(texto: string): Parada[] {
  try {
    return JSON.parse(texto);
  } catch {
    return [];
  }
}

/** Olvida el camino: guarda nombres de clientes y no debe pasar a quien entre después. */
export function OlvidarCamino() {
  useEffect(() => guardar([]), []);
  return null;
}

/** Botón para volver por donde se vino. Sin `padre` solo apunta que se pasó por aquí. */
export function Volver({
  nombre,
  pestana,
  formulario,
  padre,
  oscura = false,
  rastro: conRastro = true,
}: Omit<Parada, "href"> & {
  padre?: { href: string; nombre: string };
  oscura?: boolean;
  /** Enseña también las pantallas anteriores, si caben. */
  rastro?: boolean;
}) {
  const ruta = usePathname();
  const parametros = new URLSearchParams(useSearchParams());
  parametros.delete("editar");
  const href = parametros.size > 0 ? `${ruta}?${parametros}` : ruta;
  const camino = interpretar(useSyncExternalStore(suscribir, leer, () => "[]"));

  useEffect(() => {
    guardar(avanzar(interpretar(leer()), { href, nombre, pestana, formulario }));
  }, [href, nombre, pestana, formulario]);

  if (!padre) return null;
  const actual = { href, nombre, pestana, formulario };
  const destino = anterior(camino, actual, padre);
  const recorrido = conRastro ? rastro(camino, actual, padre) : [];

  return (
    <nav
      aria-label="Dónde estás"
      className={cn("flex min-w-0 items-center gap-4", oscura && "outline-sidebar-ring")}
    >
      <Link
        href={destino.href as Route}
        transitionTypes={["atras"]}
        className={cn(
          "group flex min-h-11.5 max-w-full min-w-0 shrink-0 items-center gap-2 rounded-[0.9375rem] border pr-4.5 pl-3 text-lg font-medium outline-offset-3 transition-[scale,background-color] duration-160 focus-visible:outline-3 active:scale-97 md:max-w-[60%]",
          oscura
            ? "border-white/35 bg-white/10 outline-sidebar-ring hover:bg-white/20"
            : "border-input bg-white/70 hover:bg-white",
        )}
      >
        <ChevronLeft
          aria-hidden
          className="size-5 shrink-0 transition-transform group-hover:-translate-x-0.5"
        />
        <span className="truncate">Volver a {destino.nombre}</span>
      </Link>
      {recorrido.length > 0 && (
        <ol className="hidden min-w-0 items-center gap-2 md:flex">
          {recorrido.map((parada) => (
            <li key={parada.href} className="flex min-w-0 items-center gap-2">
              <Link
                href={parada.href as Route}
                transitionTypes={["atras"]}
                className="truncate rounded-sm py-2 underline-offset-4 outline-inherit hover:underline focus-visible:outline-3"
              >
                {parada.nombre}
              </Link>
              <span aria-hidden className="opacity-60">
                /
              </span>
            </li>
          ))}
          <li aria-current="page" className="truncate font-semibold">
            {nombre}
          </li>
        </ol>
      )}
    </nav>
  );
}
