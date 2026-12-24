"use client";

import { PhoneCall, X } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { AreaTexto, Campo, Formulario, Seleccion } from "@/components/formulario";
import { Button } from "@/components/ui/button";
import { TIPOS } from "@/features/plazos/validacion";
import { apuntarLlamada } from "./acciones";

/** Botón y ventana para dejar apuntada una llamada y lo siguiente que hay que hacer. */
export function ApuntarLlamada({
  expedientes,
  className,
}: {
  /** Nombre de cada expediente posible. Si solo hay uno, no se pregunta. */
  expedientes: Record<string, string>;
  className: string;
}) {
  const ventana = useRef<HTMLDialogElement>(null);
  // Cada llamada lleva sus identificadores. Lo escrito se conserva al cerrar sin guardar.
  const [llamada, setLlamada] = useState<{ id: string; tareaId: string } | null>(null);
  const [aviso, setAviso] = useState("");

  function abrir() {
    setAviso("");
    setLlamada((actual) => actual ?? { id: crypto.randomUUID(), tareaId: crypto.randomUUID() });
    ventana.current?.showModal();
    ventana.current?.querySelector("textarea")?.focus();
  }

  function alGuardar() {
    ventana.current?.close();
    setLlamada(null);
    setAviso("Llamada apuntada.");
  }

  return (
    <div>
      <button type="button" onClick={abrir} className={className}>
        <PhoneCall aria-hidden className="size-5" />
        Anotar una llamada
      </button>
      <p role="status" className="mt-2 font-semibold empty:hidden">
        {aviso}
      </p>
      <dialog
        ref={ventana}
        aria-labelledby="titulo-llamada"
        className="aparece hoja m-auto max-h-[92dvh] w-[min(38rem,calc(100vw-1.5rem))] overflow-y-auto rounded-[1.625rem] text-foreground backdrop:bg-[#020816]/60 backdrop:backdrop-blur-sm"
      >
        <div className="relative p-5 md:p-7">
          <h2 id="titulo-llamada" className="pr-12 font-titulo text-2xl font-medium">
            Anotar una llamada
          </h2>
          {llamada && (
            <FormularioLlamada
              key={llamada.id}
              {...llamada}
              expedientes={expedientes}
              alGuardar={alGuardar}
            />
          )}
          <button
            type="button"
            onClick={() => ventana.current?.close()}
            aria-label="Cerrar"
            className="absolute top-3 right-3 grid size-11 place-items-center rounded-xl hover:bg-secondary focus-visible:outline-3"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
      </dialog>
    </div>
  );
}

function FormularioLlamada({
  id,
  tareaId,
  expedientes,
  alGuardar,
}: {
  id: string;
  tareaId: string;
  expedientes: Record<string, string>;
  alGuardar: () => void;
}) {
  const [estado, accion, guardando] = useActionState(apuntarLlamada, null);
  const errores = estado && "errores" in estado ? estado.errores : {};
  const [unico, ...otros] = Object.entries(expedientes);
  const guardada = estado !== null && "guardada" in estado;

  useEffect(() => {
    if (guardada) alGuardar();
    // Solo cuando se guarda: `alGuardar` cambia en cada pintado.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guardada]);

  return (
    <Formulario accion={accion} estado={estado} className="mt-4 grid gap-5">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="tarea_id" value={tareaId} />
      {otros.length > 0 ? (
        <Seleccion
          id="llamada_expediente"
          etiqueta="¿Por qué asunto?"
          opciones={expedientes}
          vacia="Elige uno"
          error={errores.llamada_expediente}
        />
      ) : (
        <p className="text-lg wrap-anywhere">
          Se guarda en <strong className="font-semibold">{unico[1]}</strong>.
          <input type="hidden" name="llamada_expediente" value={unico[0]} />
        </p>
      )}
      <AreaTexto
        id="llamada_texto"
        etiqueta="¿Qué habéis hablado?"
        rows={3}
        maxLength={5000}
        autoFocus
        error={errores.llamada_texto}
      />
      <fieldset className="grid gap-5 border-t border-[#d5dce6] pt-5">
        <legend className="float-left w-full font-titulo text-xl font-medium">
          Y ahora, ¿qué toca?
          <span className="ml-2 font-sans text-base text-muted-foreground">
            Si no hay nada, déjalo vacío.
          </span>
        </legend>
        <Campo
          id="llamada_tarea"
          etiqueta="Siguiente tarea"
          maxLength={200}
          error={errores.llamada_tarea}
        />
        <div className="grid items-start gap-5 sm:grid-cols-2">
          <Campo
            id="llamada_fecha"
            etiqueta="Para cuándo"
            type="date"
            error={errores.llamada_fecha}
          />
          <Seleccion id="llamada_tipo" etiqueta="Tipo" opciones={TIPOS} defaultValue="tarea" />
        </div>
      </fieldset>
      <p role="alert" className="font-semibold text-destructive empty:hidden">
        {errores.general}
      </p>
      <Button type="submit" size="xl" className="h-12 w-fit" disabled={guardando}>
        {guardando ? "Guardando…" : "Guardar la llamada"}
      </Button>
    </Formulario>
  );
}
