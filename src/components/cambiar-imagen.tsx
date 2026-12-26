"use client";

import { useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { reducirImagen } from "@/lib/imagen";

/** Subir, cambiar o quitar una imagen. Se guarda al elegirla. */
export function CambiarImagen({
  tipo,
  etiqueta,
  puesta,
  accion,
  children,
}: {
  tipo: "foto" | "logotipo";
  etiqueta: string;
  puesta: boolean;
  /** Recibe la imagen en `imagen`, o nada si se quita. */
  accion: (datos: FormData) => Promise<{ error?: string }>;
  /** Cómo se ve ahora. */
  children: React.ReactNode;
}) {
  const selector = useRef<HTMLInputElement>(null);
  const [guardando, empezar] = useTransition();
  const [error, setError] = useState<string>();

  function guardar(archivo?: File) {
    empezar(async () => {
      const datos = new FormData();
      if (archivo) {
        try {
          datos.set("imagen", await reducirImagen(archivo, tipo), tipo);
        } catch {
          setError("No se puede abrir esa imagen. Prueba con un archivo JPG o PNG.");
          return;
        }
      }
      setError((await accion(datos)).error);
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-5">
      {children}
      <div>
        <div className="flex flex-wrap gap-3">
          <input
            ref={selector}
            type="file"
            accept="image/*"
            aria-label={etiqueta}
            className="sr-only"
            tabIndex={-1}
            onChange={(evento) => {
              const archivo = evento.target.files?.[0];
              evento.target.value = "";
              if (archivo) guardar(archivo);
            }}
          />
          <Button
            size="xl"
            variant="outline"
            className="h-12 px-5 text-base"
            disabled={guardando}
            onClick={() => selector.current?.click()}
          >
            {guardando ? "Guardando…" : `${puesta ? "Cambiar" : "Subir"} ${tipo}`}
          </Button>
          {puesta && (
            <Button
              size="xl"
              variant="ghost"
              className="h-12 px-5 text-base"
              disabled={guardando}
              onClick={() => guardar()}
            >
              Quitar
            </Button>
          )}
        </div>
        <p role="alert" className="mt-2 font-semibold text-destructive empty:hidden">
          {error}
        </p>
      </div>
    </div>
  );
}
