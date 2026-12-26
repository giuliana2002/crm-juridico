"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import type { Respuesta } from "./acciones";
import { useCodigoNuevo } from "./codigo-nuevo";

/** Ejecuta un cambio de acceso y, si crea un código, lo enseña. */
export function BotonAcceso({
  accion,
  nombre,
  principal = false,
  children,
}: {
  accion: () => Promise<Respuesta>;
  /** A quién afecta: completa el nombre del botón para quien no ve la fila. */
  nombre: string;
  principal?: boolean;
  children: string;
}) {
  const [guardando, empezar] = useTransition();
  const [error, setError] = useState<string>();
  const ensenar = useCodigoNuevo();

  return (
    <>
      <Button
        size="xl"
        variant={principal ? "default" : "outline"}
        className="h-12 px-5 text-base"
        disabled={guardando}
        aria-label={`${children}: ${nombre}`}
        onClick={() =>
          empezar(async () => {
            const respuesta = await accion();
            setError(respuesta.error);
            if (respuesta.codigo) ensenar({ codigo: respuesta.codigo, nombre });
          })
        }
      >
        {children}
      </Button>
      {error && (
        <p role="alert" className="w-full font-semibold text-destructive">
          {error}
        </p>
      )}
    </>
  );
}
