"use client";

import type { Route } from "next";
import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { guardar } from "./acciones";
import type { ErroresCliente, FichaCliente } from "./datos";

const CAMPO = "h-12 rounded-xl bg-white px-4 text-lg md:text-lg";

type Texto = Exclude<keyof ErroresCliente, "id" | "tipo" | "estado" | "notas" | "general">;

const contacto: { id: Texto; nombre: string; props?: React.ComponentProps<"input"> }[] = [
  { id: "nif", nombre: "NIF, NIE o CIF", props: { autoCapitalize: "characters", maxLength: 20 } },
  { id: "telefono", nombre: "Teléfono", props: { type: "tel", maxLength: 40 } },
  { id: "email", nombre: "Correo electrónico", props: { type: "email", maxLength: 254 } },
  { id: "direccion", nombre: "Dirección", props: { maxLength: 300 } },
];

const despacho: typeof contacto = [
  { id: "origen", nombre: "Llegó por", props: { maxLength: 200 } },
  { id: "consentimiento_en", nombre: "Firmó la protección de datos el", props: { type: "date" } },
  { id: "conflicto_revisado_en", nombre: "Conflicto de intereses revisado el", props: { type: "date" } },
];

const estados = { activo: "Activo", potencial: "Potencial", inactivo: "Inactivo" };

export function FormularioCliente({ id, cliente }: { id: string; cliente?: FichaCliente }) {
  const [estado, accion, guardando] = useActionState(guardar.bind(null, !cliente), null);
  const formulario = useRef<HTMLFormElement>(null);
  const errores: ErroresCliente = estado?.errores ?? {};

  useEffect(() => {
    formulario.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [estado]);

  function campo({ id: nombreCampo, nombre, props }: (typeof contacto)[number]) {
    const error = errores[nombreCampo];
    return (
      <div key={nombreCampo} className="grid content-start gap-2">
        <Label htmlFor={nombreCampo} className="text-base">
          {nombre}
        </Label>
        <Input
          id={nombreCampo}
          name={nombreCampo}
          autoComplete="off"
          defaultValue={cliente?.[nombreCampo] ?? ""}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `error-${nombreCampo}` : undefined}
          className={CAMPO}
          {...props}
        />
        <Error campo={nombreCampo} texto={error} />
      </div>
    );
  }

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
      className="grid max-w-3xl gap-10"
    >
      <input type="hidden" name="id" value={id} />

      <fieldset className="grid gap-5">
        <legend className="mb-5 font-titulo text-2xl font-medium">Quién es</legend>
        <div className="flex flex-wrap gap-x-7">
          {(["fisica", "juridica"] as const).map((tipo) => (
            <label key={tipo} className="flex min-h-11 items-center gap-2.5 text-lg">
              <input
                type="radio"
                name="tipo"
                value={tipo}
                defaultChecked={(cliente?.tipo ?? "fisica") === tipo}
                className="size-5 accent-foreground"
              />
              {tipo === "fisica" ? "Persona" : "Empresa"}
            </label>
          ))}
        </div>
        {campo({ id: "nombre", nombre: "Nombre completo", props: { required: true, maxLength: 200 } })}
        <div className="grid gap-5 sm:grid-cols-2">{contacto.map(campo)}</div>
      </fieldset>

      <fieldset className="grid gap-5">
        <legend className="mb-5 font-titulo text-2xl font-medium">En el despacho</legend>
        <div className="grid items-end gap-5 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="estado" className="text-base">
              Estado
            </Label>
            <select
              id="estado"
              name="estado"
              defaultValue={cliente?.estado ?? "activo"}
              className={`${CAMPO} border border-input outline-none focus-visible:ring-3 focus-visible:ring-ring/50`}
            >
              {Object.entries(estados).map(([valor, nombre]) => (
                <option key={valor} value={valor}>
                  {nombre}
                </option>
              ))}
            </select>
          </div>
          {despacho.map(campo)}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="notas" className="text-base">
            Antes de llamar
          </Label>
          <textarea
            id="notas"
            name="notas"
            rows={4}
            maxLength={5000}
            defaultValue={cliente?.notas ?? ""}
            aria-invalid={errores.notas ? true : undefined}
            aria-describedby="ayuda-notas"
            className="rounded-xl border border-input bg-white px-4 py-3 text-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          <p id="ayuda-notas" className="text-muted-foreground">
            A qué hora prefiere hablar, qué le preocupa, qué le prometimos.
          </p>
          <Error campo="notas" texto={errores.notas} />
        </div>
      </fieldset>

      <p role="alert" className="font-semibold text-destructive empty:hidden">
        {errores.general}
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" variant="oro" size="xl" disabled={guardando}>
          {guardando ? "Guardando…" : "Guardar cliente"}
        </Button>
        <Link
          href={(cliente ? `/clientes/${id}` : "/clientes") as Route}
          className="flex min-h-11 items-center px-3 text-lg underline underline-offset-4"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}

function Error({ campo, texto }: { campo: string; texto?: string }) {
  if (!texto) return null;
  return (
    <p id={`error-${campo}`} className="font-semibold text-destructive">
      {texto}
    </p>
  );
}
