"use client";

import type { Route } from "next";
import Link from "next/link";
import { useActionState } from "react";
import { AreaTexto, Campo, Formulario, Seleccion } from "@/components/formulario";
import { Button } from "@/components/ui/button";
import { guardar } from "./acciones";
import { ResultadoConflicto, useConflictos } from "./aviso-conflicto";
import type { ErroresCliente, FichaCliente } from "./datos";

const estados = { activo: "Activo", potencial: "Potencial", inactivo: "Inactivo" };

export function FormularioCliente({ id, cliente }: { id: string; cliente?: FichaCliente }) {
  const [estado, accion, guardando] = useActionState(guardar.bind(null, !cliente), null);
  const errores: ErroresCliente = estado?.errores ?? {};
  const [conflictos, mirar] = useConflictos();

  function campo(nombre: Exclude<keyof ErroresCliente, "general">) {
    return { id: nombre, defaultValue: cliente?.[nombre] ?? "", error: errores[nombre] };
  }

  return (
    <Formulario accion={accion} estado={estado} className="grid max-w-3xl gap-10">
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
        <Campo
          {...campo("nombre")}
          etiqueta="Nombre completo"
          required
          maxLength={200}
          onChange={(evento) => mirar({ clienteId: id, cliente: evento.target.value })}
        />
        <ResultadoConflicto resultado={conflictos} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo
            {...campo("nif")}
            etiqueta="NIF, NIE o CIF"
            autoCapitalize="characters"
            maxLength={20}
          />
          <Campo {...campo("telefono")} etiqueta="Teléfono" type="tel" maxLength={40} />
          <Campo {...campo("email")} etiqueta="Correo electrónico" type="email" maxLength={254} />
          <Campo {...campo("direccion")} etiqueta="Dirección" maxLength={300} />
        </div>
      </fieldset>

      <fieldset className="grid gap-5">
        <legend className="mb-5 font-titulo text-2xl font-medium">En el despacho</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Seleccion
            id="estado"
            etiqueta="Estado"
            opciones={estados}
            defaultValue={cliente?.estado ?? "activo"}
          />
          <Campo {...campo("origen")} etiqueta="Llegó por" maxLength={200} />
          <Campo
            {...campo("consentimiento_en")}
            etiqueta="Firmó la protección de datos el"
            type="date"
          />
          <Campo
            {...campo("conflicto_revisado_en")}
            etiqueta="Conflicto de intereses revisado el"
            type="date"
          />
        </div>
        <AreaTexto
          {...campo("notas")}
          etiqueta="Antes de llamar"
          ayuda="A qué hora prefiere hablar, qué le preocupa, qué le prometimos."
          maxLength={5000}
        />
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
          transitionTypes={["atras"]}
          className="flex min-h-11 items-center px-3 text-lg underline underline-offset-4"
        >
          Cancelar
        </Link>
      </div>
    </Formulario>
  );
}
