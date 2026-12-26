"use client";

import { Search } from "lucide-react";
import Form from "next/form";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";

/** Busca mientras se escribe y deja el texto en la dirección, en `?q=`. */
export function Buscador({
  ruta,
  etiqueta,
  ejemplo,
  texto,
}: {
  ruta: "/clientes" | "/documentos";
  etiqueta: string;
  ejemplo: string;
  texto: string;
}) {
  const router = useRouter();
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [buscando, iniciar] = useTransition();

  useEffect(() => () => clearTimeout(espera.current), []);

  function buscar(valor: string) {
    clearTimeout(espera.current);
    espera.current = setTimeout(() => {
      const q = valor.trim();
      const destino = q ? `${ruta}?${new URLSearchParams({ q })}` : ruta;
      iniciar(() => router.replace(destino as Route, { scroll: false }));
    }, 250);
  }

  return (
    <Form action={ruta} role="search" onSubmit={() => clearTimeout(espera.current)}>
      <label htmlFor="q" className="text-muted-foreground">
        {etiqueta}
      </label>
      <div className="mt-1 flex items-center gap-3.5 border-b-[2.5px] border-foreground focus-within:border-realce focus-within:shadow-[0_3px_0_0_var(--realce)]">
        <Search aria-hidden className={`size-6 shrink-0 ${buscando ? "animate-pulse" : ""}`} />
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={texto}
          onChange={(evento) => buscar(evento.target.value)}
          placeholder={ejemplo}
          autoComplete="off"
          className="h-15 min-w-0 flex-1 bg-transparent font-titulo text-lg sm:text-xl outline-none placeholder:text-muted-foreground md:text-2xl"
        />
      </div>
    </Form>
  );
}
