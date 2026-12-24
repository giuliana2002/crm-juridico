"use client";

import type { Route } from "next";
import Link from "next/link";
import { useActionState, useRef } from "react";
import { AreaTexto, Campo, Formulario, Seleccion } from "@/components/formulario";
import { Button } from "@/components/ui/button";
import { ResultadoConflicto, useConflictos } from "@/features/clientes/aviso-conflicto";
import { guardar } from "./acciones";
import type { FichaExpediente } from "./datos";
import { ESTADOS, FASES, MATERIAS, type ErroresExpediente } from "./validacion";

export function FormularioExpediente({
  id,
  hoy,
  clientes,
  clienteId,
  expediente,
}: {
  id: string;
  hoy: string;
  clientes: Record<string, string>;
  clienteId?: string;
  expediente?: FichaExpediente;
}) {
  const [estado, accion, guardando] = useActionState(guardar.bind(null, !expediente), null);
  const errores: ErroresExpediente = estado?.errores ?? {};
  const [conflictos, mirar] = useConflictos();
  // Lo elegido y lo escrito hasta ahora; al cambiar uno se vuelven a mirar los dos.
  const partes = useRef({
    clienteId: expediente?.cliente_id ?? clienteId,
    contrario: expediente?.contrario ?? "",
  });
  function revisar(cambio: Partial<typeof partes.current>) {
    partes.current = { ...partes.current, ...cambio };
    const elegido = partes.current.clienteId || undefined;
    mirar({
      clienteId: elegido,
      cliente: expediente?.clientes.nombre ?? (elegido && clientes[elegido]),
      contrario: partes.current.contrario,
    });
  }
  const cancelar = expediente
    ? `/expedientes/${id}`
    : clienteId
      ? `/clientes/${clienteId}`
      : "/expedientes";

  function campo(nombre: Exclude<keyof ErroresExpediente, "general">) {
    return { id: nombre, defaultValue: expediente?.[nombre] ?? "", error: errores[nombre] };
  }

  return (
    <Formulario accion={accion} estado={estado} className="grid max-w-3xl gap-10">
      <input type="hidden" name="id" value={id} />

      <fieldset className="grid gap-5">
        <legend className="mb-5 font-titulo text-2xl font-medium">El asunto</legend>
        {expediente ? (
          <input type="hidden" name="cliente_id" value={expediente.cliente_id} />
        ) : (
          <Seleccion
            id="cliente_id"
            etiqueta="Cliente"
            opciones={clientes}
            vacia="Elige un cliente"
            defaultValue={clienteId ?? ""}
            error={errores.cliente_id}
            onChange={(evento) => revisar({ clienteId: evento.target.value })}
          />
        )}
        <Campo
          {...campo("titulo")}
          etiqueta="Asunto"
          ayuda="Un nombre corto que reconozcas, como «Despido de Elena Prieto»."
          required
          maxLength={200}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <Seleccion
            {...campo("materia")}
            etiqueta="Materia"
            opciones={MATERIAS}
            vacia="Elige la materia"
          />
          <Campo
            {...campo("abierto_en")}
            defaultValue={expediente?.abierto_en ?? hoy}
            etiqueta="Abierto el"
            type="date"
          />
          <Seleccion
            {...campo("fase")}
            defaultValue={expediente?.fase ?? "estudio"}
            etiqueta="Fase"
            opciones={FASES}
          />
          <Seleccion
            {...campo("estado")}
            defaultValue={expediente?.estado ?? "abierto"}
            etiqueta="Estado"
            opciones={ESTADOS}
          />
        </div>
        <AreaTexto {...campo("descripcion")} etiqueta="De qué va" maxLength={5000} />
        <Campo {...campo("pretension")} etiqueta="Qué pedimos" maxLength={300} />
      </fieldset>

      <fieldset className="grid gap-5">
        <legend className="mb-5 font-titulo text-2xl font-medium">Contrario y juzgado</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo
            {...campo("contrario")}
            etiqueta="Parte contraria"
            maxLength={200}
            onChange={(evento) => revisar({ contrario: evento.target.value })}
          />
          <Campo {...campo("procedimiento")} etiqueta="Procedimiento" maxLength={200} />
          <Campo {...campo("juzgado")} etiqueta="Juzgado" maxLength={200} />
          <Campo {...campo("autos")} etiqueta="Número de autos" maxLength={50} />
          <Campo {...campo("nig")} etiqueta="NIG" maxLength={50} />
          <Campo {...campo("honorarios")} etiqueta="Honorarios" maxLength={200} />
        </div>
        <ResultadoConflicto resultado={conflictos} />
      </fieldset>

      <p role="alert" className="font-semibold text-destructive empty:hidden">
        {errores.general}
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" variant="oro" size="xl" disabled={guardando}>
          {guardando ? "Guardando…" : "Guardar expediente"}
        </Button>
        <Link
          href={cancelar as Route}
          transitionTypes={["atras"]}
          className="flex min-h-11 items-center px-3 text-lg underline underline-offset-4"
        >
          Cancelar
        </Link>
      </div>
    </Formulario>
  );
}
