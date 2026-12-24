"use client";

import { useActionState } from "react";
import { Campo, Formulario, Seleccion } from "@/components/formulario";
import { Button } from "@/components/ui/button";
import { guardar } from "./acciones";
import type { Plazo } from "./datos";
import { TIPOS } from "./validacion";

/**
 * Con `plazo` lo edita. Con `expedientes` deja elegir a cuál pertenece. Con `propuesta` empieza
 * relleno, pero no guarda nada hasta que se pulsa el botón.
 */
export function FormularioPlazo({
  id,
  expedienteId,
  expedientes,
  plazo,
  propuesta,
}: {
  id: string;
  expedienteId?: string;
  expedientes?: Record<string, string>;
  plazo?: Plazo;
  propuesta?: { tipo: Plazo["tipo"]; titulo: string; fecha?: string; hora?: string };
}) {
  const [estado, accion, guardando] = useActionState(guardar.bind(null, !plazo), null);
  const errores = estado?.errores ?? {};
  const actual = estado?.siguiente ?? id;
  const inicial = plazo ?? propuesta;

  return (
    <Formulario accion={accion} estado={estado} className="hoja rounded-2xl p-5 md:p-6">
      <div key={actual} className="grid gap-5">
        <input type="hidden" name="id" value={actual} />
        {expedienteId && <input type="hidden" name="expediente_id" value={expedienteId} />}
        <Campo
          id="titulo"
          etiqueta="¿Qué hay que hacer?"
          maxLength={200}
          defaultValue={inicial?.titulo}
          error={errores.titulo}
        />
        {expedientes && (
          <Seleccion
            id="expediente_id"
            etiqueta="Expediente"
            opciones={expedientes}
            vacia="Elige uno"
            error={errores.expediente_id}
          />
        )}
        <div className="grid items-start gap-5 sm:grid-cols-3">
          <Campo
            id="fecha"
            etiqueta="Fecha"
            type="date"
            defaultValue={inicial?.fecha}
            error={errores.fecha}
          />
          <Campo
            id="hora"
            etiqueta="Hora, si la hay"
            type="time"
            defaultValue={inicial?.hora?.slice(0, 5)}
            error={errores.hora}
          />
          <Seleccion
            id="tipo"
            etiqueta="Tipo"
            opciones={TIPOS}
            defaultValue={inicial?.tipo ?? "plazo"}
          />
        </div>
        <Button type="submit" size="xl" className="h-12 w-fit" disabled={guardando}>
          {guardando ? "Guardando…" : plazo ? "Guardar cambios" : "Añadir"}
        </Button>
      </div>
      <p role="alert" className="mt-4 font-semibold text-destructive empty:hidden">
        {errores.general}
      </p>
    </Formulario>
  );
}
