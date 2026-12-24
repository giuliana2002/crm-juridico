"use client";

import { Search } from "lucide-react";
import Form from "next/form";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";

export function BuscadorClientes({ texto }: { texto: string }) {
  const router = useRouter();
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [buscando, iniciar] = useTransition();

  useEffect(() => () => clearTimeout(espera.current), []);

  function buscar(valor: string) {
    clearTimeout(espera.current);
    espera.current = setTimeout(() => {
      const q = valor.trim();
      const destino = q ? `/clientes?${new URLSearchParams({ q })}` : "/clientes";
      iniciar(() => router.replace(destino as Route, { scroll: false }));
    }, 250);
  }

  return (
    <Form action="/clientes" role="search" onSubmit={() => clearTimeout(espera.current)}>
      <label htmlFor="q" className="text-muted-foreground">
        ¿Quién ha llamado?
      </label>
      <div className="mt-1 flex items-center gap-3.5 border-b-[2.5px] border-foreground">
        <Search aria-hidden className={`size-6 shrink-0 ${buscando ? "animate-pulse" : ""}`} />
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={texto}
          onChange={(evento) => buscar(evento.target.value)}
          placeholder="Nombre, NIF, teléfono o correo"
          autoComplete="off"
          className="h-15 min-w-0 flex-1 bg-transparent font-titulo text-xl outline-offset-6 placeholder:text-[#5c6b84] focus-visible:outline-3 md:text-2xl"
        />
      </div>
    </Form>
  );
}
