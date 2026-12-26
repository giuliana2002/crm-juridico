"use client";

import { useRef, useState, useTransition } from "react";
import { Foto } from "@/components/foto";
import { Button } from "@/components/ui/button";
import { cambiarFoto } from "./acciones";

const LADO = 512;

/** Recorta al centro y reduce. De paso quita los datos ocultos, como el lugar de la foto. */
async function reducir(archivo: File): Promise<Blob> {
  const imagen = await createImageBitmap(archivo);
  const lado = Math.min(imagen.width, imagen.height);
  const lienzo = document.createElement("canvas");
  lienzo.width = lienzo.height = LADO;
  const dibujo = lienzo.getContext("2d")!;
  dibujo.fillStyle = "#ffffff";
  dibujo.fillRect(0, 0, LADO, LADO);
  dibujo.drawImage(
    imagen,
    (imagen.width - lado) / 2,
    (imagen.height - lado) / 2,
    lado,
    lado,
    0,
    0,
    LADO,
    LADO,
  );
  imagen.close();
  return new Promise((resolver, fallar) =>
    lienzo.toBlob((foto) => (foto ? resolver(foto) : fallar(new Error())), "image/jpeg", 0.85),
  );
}

export function CambiarFoto({
  id,
  nombre,
  fotoEn,
}: {
  id: string;
  nombre: string;
  fotoEn: string | null;
}) {
  const selector = useRef<HTMLInputElement>(null);
  const [guardando, empezar] = useTransition();
  const [error, setError] = useState<string>();

  function guardar(archivo?: File) {
    empezar(async () => {
      const datos = new FormData();
      if (archivo) {
        try {
          datos.set("foto", await reducir(archivo), "foto.jpg");
        } catch {
          setError("No se puede abrir esa imagen. Prueba con una foto JPG o PNG.");
          return;
        }
      }
      setError((await cambiarFoto(datos)).error);
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-5">
      <Foto id={id} nombre={nombre} fotoEn={fotoEn} className="size-26 text-3xl" />
      <div>
        <div className="flex flex-wrap gap-3">
          <input
            ref={selector}
            type="file"
            accept="image/*"
            aria-label="Foto de perfil"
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
            {guardando ? "Guardando…" : fotoEn ? "Cambiar foto" : "Subir foto"}
          </Button>
          {fotoEn && (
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
