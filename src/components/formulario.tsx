"use client";

import { startTransition, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const CAJA =
  "w-full rounded-xl border border-input bg-white px-4 text-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive md:text-lg";

/** Conserva lo escrito si el servidor devuelve errores y lleva el foco al primero. */
export function Formulario({
  accion,
  estado,
  className,
  children,
}: {
  accion: (datos: FormData) => void;
  estado: unknown;
  className?: string;
  children: React.ReactNode;
}) {
  const formulario = useRef<HTMLFormElement>(null);

  useEffect(() => {
    formulario.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [estado]);

  return (
    <form
      ref={formulario}
      action={accion}
      noValidate
      // Sin esto, React vacía el formulario al terminar, también cuando hay errores.
      onSubmit={(evento) => {
        evento.preventDefault();
        const datos = new FormData(evento.currentTarget);
        startTransition(() => accion(datos));
      }}
      className={className}
    >
      {children}
    </form>
  );
}

type Comun = { id: string; etiqueta: string; error?: string; ayuda?: string };

function Envoltorio({ id, etiqueta, error, ayuda, children }: Comun & { children: React.ReactNode }) {
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={id} className="text-base">
        {etiqueta}
      </Label>
      {children}
      {ayuda && (
        <p id={`ayuda-${id}`} className="text-muted-foreground">
          {ayuda}
        </p>
      )}
      {error && (
        <p id={`error-${id}`} className="font-semibold text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

function atributos({ id, error, ayuda }: Comun) {
  const descripcion = [ayuda && `ayuda-${id}`, error && `error-${id}`].filter(Boolean).join(" ");
  return {
    id,
    name: id,
    "aria-invalid": error ? (true as const) : undefined,
    "aria-describedby": descripcion || undefined,
  };
}

export function Campo({ id, etiqueta, error, ayuda, ...props }: Comun & React.ComponentProps<"input">) {
  const comun = { id, etiqueta, error, ayuda };
  return (
    <Envoltorio {...comun}>
      <Input autoComplete="off" {...props} {...atributos(comun)} className={cn(CAJA, "h-12")} />
    </Envoltorio>
  );
}

export function AreaTexto({
  id,
  etiqueta,
  error,
  ayuda,
  ...props
}: Comun & React.ComponentProps<"textarea">) {
  const comun = { id, etiqueta, error, ayuda };
  return (
    <Envoltorio {...comun}>
      <textarea rows={4} {...props} {...atributos(comun)} className={cn(CAJA, "py-3")} />
    </Envoltorio>
  );
}

export function Seleccion({
  id,
  etiqueta,
  error,
  ayuda,
  opciones,
  vacia,
  ...props
}: Comun &
  React.ComponentProps<"select"> & { opciones: Record<string, string>; vacia?: string }) {
  const comun = { id, etiqueta, error, ayuda };
  return (
    <Envoltorio {...comun}>
      <select {...props} {...atributos(comun)} className={cn(CAJA, "h-12")}>
        {vacia && <option value="">{vacia}</option>}
        {Object.entries(opciones).map(([valor, nombre]) => (
          <option key={valor} value={valor}>
            {nombre}
          </option>
        ))}
      </select>
    </Envoltorio>
  );
}
