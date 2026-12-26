"use client";

import { Search } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { Resultados } from "./datos";

const GRUPOS = [
  { clave: "clientes", nombre: "Clientes" },
  { clave: "expedientes", nombre: "Expedientes" },
  { clave: "documentos", nombre: "Documentos" },
] as const;

type Opcion = { href: string; titulo: string; detalle?: string; grupo?: string };

function opciones(resultados: Resultados): Opcion[] {
  const lista = GRUPOS.flatMap(({ clave, nombre }) =>
    resultados[clave].map(({ id, titulo, detalle }) => ({
      href: `/${clave}/${id}`,
      titulo,
      detalle,
      grupo: nombre,
    })),
  );
  return lista.length > 0 ? lista : [{ href: "/clientes/nuevo", titulo: "Crear cliente" }];
}

/** Busca mientras se escribe. Las flechas eligen e Intro abre. */
export function CampoBusqueda({
  etiqueta,
  alAbrir,
  autoFocus,
  enCaja = false,
}: {
  etiqueta: string;
  alAbrir?: () => void;
  autoFocus?: boolean;
  /** Campo recuadrado, con los resultados por encima de lo que haya debajo. */
  enCaja?: boolean;
}) {
  const router = useRouter();
  const id = useId();
  const [texto, setTexto] = useState("");
  const [respuesta, setRespuesta] = useState<{ q: string; lista: Opcion[] } | null>(null);
  const [fallo, setFallo] = useState(false);
  const [activa, setActiva] = useState(0);
  // Intro pulsado antes de que lleguen los resultados.
  const pendiente = useRef(false);
  const q = texto.trim();
  const alDia = respuesta?.q === q;
  const lista = q.length >= 2 && respuesta ? respuesta.lista : [];
  const vacia = lista.length > 0 && !lista[0].grupo;

  function abrir(opcion: Opcion) {
    pendiente.current = false;
    alAbrir?.();
    router.push(opcion.href as Route);
  }

  useEffect(() => {
    if (q.length < 2) return;
    const control = new AbortController();
    const espera = setTimeout(async () => {
      try {
        const contestacion = await fetch(`/buscar?${new URLSearchParams({ q })}`, {
          signal: control.signal,
        });
        if (!contestacion.ok) throw new Error(`Respuesta ${contestacion.status}`);
        const nuevas = opciones((await contestacion.json()) as Resultados);
        setFallo(false);
        setActiva(0);
        setRespuesta({ q, lista: nuevas });
        if (pendiente.current && nuevas[0].grupo) {
          pendiente.current = false;
          alAbrir?.();
          router.push(nuevas[0].href as Route);
        }
      } catch {
        if (!control.signal.aborted) setFallo(true);
      }
    }, 200);
    return () => {
      clearTimeout(espera);
      control.abort();
    };
  }, [q, router, alAbrir]);

  function alPulsar(evento: React.KeyboardEvent) {
    if (evento.key === "Enter") {
      evento.preventDefault();
      if (alDia && lista[activa]) abrir(lista[activa]);
      else pendiente.current = q.length >= 2;
      return;
    }
    const paso = { ArrowDown: 1, ArrowUp: -1 }[evento.key];
    if (!paso || lista.length === 0) return;
    evento.preventDefault();
    setActiva((activa + paso + lista.length) % lista.length);
  }

  return (
    <div className={cn(enCaja && "group relative text-foreground")}>
      <label htmlFor={`${id}-campo`} className={enCaja ? "sr-only" : "text-muted-foreground"}>
        {etiqueta}
      </label>
      <div
        className={cn(
          "flex items-center gap-3.5",
          enCaja
            ? "hoja rounded-2xl px-5 outline-offset-3 outline-sidebar-ring focus-within:outline-3"
            : "mt-1 border-b-[2.5px] border-foreground focus-within:border-realce focus-within:shadow-[0_3px_0_0_var(--realce)]",
        )}
      >
        <Search aria-hidden className="size-6 shrink-0" />
        <input
          id={`${id}-campo`}
          type="search"
          role="combobox"
          aria-expanded={lista.length > 0}
          aria-controls={`${id}-lista`}
          aria-activedescendant={lista.length > 0 ? `${id}-${activa}` : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          autoFocus={autoFocus}
          maxLength={200}
          value={texto}
          onChange={(evento) => {
            pendiente.current = false;
            setTexto(evento.target.value);
          }}
          onKeyDown={alPulsar}
          placeholder="Cliente, asunto o archivo"
          className={cn(
            "min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden",
            enCaja ? "h-14 text-lg" : "h-15 font-titulo text-xl md:text-2xl",
          )}
        />
      </div>
      <div
        className={cn(
          enCaja &&
            (lista.length > 0 || fallo) &&
            "hoja invisible absolute inset-x-0 top-full z-20 mt-2 max-h-96 overflow-y-auto rounded-2xl px-3 pb-3 group-focus-within:visible",
        )}
      >
        <p role="status" className={cn("mt-4", !fallo && !vacia && "sr-only")}>
          {fallo
            ? "No se ha podido buscar. Vuelve a escribirlo."
            : vacia
              ? `Nada coincide con «${respuesta?.q}».`
              : lista.length > 0
                ? `${lista.length} ${lista.length === 1 ? "resultado" : "resultados"}`
                : ""}
        </p>
        <div id={`${id}-lista`} role="listbox" aria-label="Resultados" className="mt-2">
          {lista.map((opcion, indice) => (
            <div key={opcion.href} role="presentation">
              {opcion.grupo && opcion.grupo !== lista[indice - 1]?.grupo && (
                <p aria-hidden className="mt-3 mb-1 text-sm text-muted-foreground">
                  {opcion.grupo}
                </p>
              )}
              <Link
                id={`${id}-${indice}`}
                ref={(enlace) => {
                  if (indice === activa) enlace?.scrollIntoView({ block: "nearest" });
                }}
                href={opcion.href as Route}
                role="option"
                aria-selected={indice === activa}
                tabIndex={-1}
                onClick={() => alAbrir?.()}
                onMouseEnter={() => setActiva(indice)}
                className={cn("block rounded-xl px-4 py-2.5", indice === activa && "bg-marcado")}
              >
                <span className="block text-lg leading-snug font-medium wrap-anywhere">
                  {opcion.titulo}
                </span>
                {opcion.detalle && (
                  <span className="block text-muted-foreground wrap-anywhere">
                    {opcion.detalle}
                  </span>
                )}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
