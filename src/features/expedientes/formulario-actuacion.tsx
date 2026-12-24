"use client";

import { useActionState } from "react";
import { AreaTexto, Campo, Formulario, Seleccion } from "@/components/formulario";
import { Button } from "@/components/ui/button";
import { apuntar } from "./acciones";
import { ACTUACIONES } from "./validacion";

export function FormularioActuacion({
  id,
  expedienteId,
  hoy,
}: {
  id: string;
  expedienteId: string;
  hoy: string;
}) {
  const [estado, accion, guardando] = useActionState(apuntar, null);
  const errores = estado?.errores ?? {};

  return (
    <Formulario accion={accion} estado={estado} className="hoja rounded-2xl p-5 md:p-6">
      <Campos key={estado?.siguiente ?? id}>
        <input type="hidden" name="id" value={estado?.siguiente ?? id} />
        <input type="hidden" name="expediente_id" value={expedienteId} />
        <AreaTexto
          id="texto"
          etiqueta="¿Qué acaba de pasar?"
          rows={3}
          maxLength={5000}
          error={errores.texto}
        />
        <div className="grid items-end gap-5 sm:grid-cols-[1fr_1fr_auto]">
          <Seleccion id="tipo" etiqueta="Tipo" opciones={ACTUACIONES} defaultValue="llamada" />
          <Campo id="fecha" etiqueta="Fecha" type="date" defaultValue={hoy} error={errores.fecha} />
          <Button type="submit" size="xl" className="h-12" disabled={guardando}>
            {guardando ? "Apuntando…" : "Apuntar"}
          </Button>
        </div>
      </Campos>
      <p role="alert" className="mt-4 font-semibold text-destructive empty:hidden">
        {errores.general}
      </p>
    </Formulario>
  );
}

function Campos({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-5">{children}</div>;
}
