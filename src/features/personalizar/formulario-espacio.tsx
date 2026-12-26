"use client";

import { Opciones } from "@/features/perfiles/opciones";
import { cn } from "@/lib/utils";
import { guardarEspacio } from "./acciones";
import { AVISOS, FONDOS, ORDENES, type Fondo, type Orden } from "./opciones";
import { Panel } from "./panel";

const EJEMPLOS = {
  despido: ["carpeta-zafiro", "Laboral, en 5 días", "Un despido"],
  salarios: ["carpeta-zafiro", "Laboral, sin plazo", "Unos salarios"],
  divorcio: ["carpeta-ciruela", "Familia, mañana", "Un divorcio"],
} as const;

const PILAS: Record<Orden, (keyof typeof EJEMPLOS)[]> = {
  movimiento: ["salarios", "divorcio", "despido"],
  plazo: ["divorcio", "despido", "salarios"],
  materia: ["despido", "salarios", "divorcio"],
};

/** Lo que cada persona del despacho ve a su gusto. No cambia nada para las demás. */
export function FormularioEspacio({
  fondo,
  orden,
  avisoDias,
}: {
  fondo: Fondo;
  orden: Orden;
  avisoDias: number;
}) {
  return (
    <Panel
      accion={guardarEspacio}
      inicial={{ fondo: fondo as string, orden: orden as string, aviso_dias: String(avisoDias) }}
      fondo={(valores) => valores.fondo as Fondo}
      campos={() => (
        <>
          <Opciones nombre="fondo" titulo="Fondo" opciones={FONDOS} actual={fondo} muestras />
          <Opciones
            nombre="orden"
            titulo="Orden de las carpetas"
            ayuda="Cómo se apilan en Inicio y en Expedientes."
            opciones={ORDENES}
            actual={orden}
          />
          <Opciones
            nombre="aviso_dias"
            titulo="Destacar un plazo en Inicio"
            ayuda="Los vencidos salen siempre."
            opciones={AVISOS}
            actual={String(avisoDias)}
          />
        </>
      )}
      vista={(valores) => (
        <>
          <p className="text-lg">
            Inicio destacará lo más urgente{" "}
            <strong>{AVISOS[Number(valores.aviso_dias) as keyof typeof AVISOS]}</strong>.
          </p>
          <ul className="mt-6 grid gap-3">
            {PILAS[valores.orden as Orden].map((clave) => {
              const [color, pestana, titulo] = EJEMPLOS[clave];
              return (
                <li key={clave} className={cn(color)}>
                  <p className="carpeta-pestana w-fit rounded-t-xl px-4 pt-1.5 pb-1 text-sm">
                    {pestana}
                  </p>
                  <p className="carpeta-cuerpo rounded-2xl rounded-tl-none px-4 py-4 font-titulo text-xl font-medium">
                    {titulo}
                  </p>
                </li>
              );
            })}
          </ul>
        </>
      )}
    />
  );
}
