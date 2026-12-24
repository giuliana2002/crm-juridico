"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Plazo } from "./datos";

const LETRAS = ["D", "L", "M", "X", "J", "V", "S"];
const largo = new Intl.DateTimeFormat("es-ES", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

function nombre(fecha: string) {
  const texto = largo.format(new Date(fecha));
  return texto[0].toUpperCase() + texto.slice(1);
}

/** Cada columna es un día; la barra crece con lo que haya que hacer. */
export function DiezDias({ dias, plazos }: { dias: string[]; plazos: Plazo[] }) {
  const porDia = (dia: string) => plazos.filter(({ fecha }) => fecha === dia);
  const [elegido, setElegido] = useState(
    () => dias.find((dia) => porDia(dia).length > 0) ?? dias[0],
  );
  // Al pasar la medianoche, el día elegido puede haber salido de la lista.
  const activo = dias.includes(elegido) ? elegido : dias[0];
  const suyos = porDia(activo);

  return (
    <section aria-labelledby="diez-dias">
      <h2 id="diez-dias" className="font-titulo text-2xl font-medium">
        Los próximos diez días
      </h2>
      <div className="mt-3.5 grid grid-cols-10 gap-1">
        {dias.map((dia) => {
          const fecha = new Date(dia);
          const cuantos = porDia(dia).length;
          return (
            <button
              key={dia}
              type="button"
              onClick={() => setElegido(dia)}
              aria-pressed={dia === activo}
              aria-label={`${nombre(dia)}, ${cuantos === 0 ? "nada pendiente" : `${cuantos} ${cuantos === 1 ? "pendiente" : "pendientes"}`}`}
              className={cn(
                "flex h-27 flex-col items-center gap-1 overflow-hidden rounded-[0.875rem] pt-2.5 shadow-md transition-colors outline-offset-3 focus-visible:outline-3",
                dia === activo ? "bg-foreground text-white" : "bg-white hover:bg-secondary",
              )}
            >
              <span aria-hidden className="text-sm">
                {LETRAS[fecha.getUTCDay()]}
              </span>
              <span aria-hidden className="font-titulo text-xl font-medium">
                {fecha.getUTCDate()}
              </span>
              <span
                aria-hidden
                className="mt-auto w-full bg-[#d9a92f] transition-[height] duration-300"
                style={{ height: `${Math.min(cuantos, 3) * 0.75}rem` }}
              />
            </button>
          );
        })}
      </div>
      <div aria-live="polite" className="mt-4 min-h-14 text-lg">
        <div key={activo} className="animate-in duration-200 fade-in slide-in-from-bottom-1">
          <p className="font-semibold">{nombre(activo)}</p>
          {suyos.length === 0 && <p className="text-muted-foreground">Nada pendiente.</p>}
          <ul>
            {suyos.map(({ id, titulo, hora, expedientes: expediente }) => (
              <li key={id} className="mt-1 wrap-anywhere">
                {hora && `${hora.slice(0, 5)}, `}
                {titulo}.{" "}
                <Link
                  href={`/expedientes/${expediente.id}?parte=plazos`}
                  className="underline underline-offset-4"
                >
                  {expediente.titulo}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
