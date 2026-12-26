import { Phone } from "lucide-react";
import Link from "next/link";
import { ViewTransition } from "react";
import { cuandoEs, formatearFecha } from "@/lib/fechas";
import { cn } from "@/lib/utils";
import type { ResumenExpediente } from "./datos";
import { ESTADOS, FASES, MATERIAS, type Materia } from "./validacion";

/** Color de cada materia; lo usan `carpeta-pestana` y `carpeta-cuerpo`. */
export const COLOR: Record<Materia, string> = {
  laboral: "carpeta-zafiro",
  familia: "carpeta-ciruela",
  civil: "carpeta-esmeralda",
  penal: "carpeta-pizarra",
  administrativo: "carpeta-pizarra",
  otra: "carpeta-pizarra",
};

/** Carpetas apiladas como sobre una mesa. Al abrir una se cierra la anterior. */
export function Mesa({
  expedientes,
  cerradas = false,
}: {
  expedientes: ResumenExpediente[];
  /** Sin abrir la primera, donde hay poco sitio. */
  cerradas?: boolean;
}) {
  return (
    <ul className="@container">
      {expedientes.map((expediente, posicion) => (
        <ViewTransition
          key={expediente.id}
          name={`carpeta-${expediente.id}`}
          share="carpeta-abierta"
          default="none"
        >
          <li className={cn("relative", COLOR[expediente.materia], posicion > 0 && "-mt-3")}>
            <div
              className="carpeta-pestana w-fit max-w-[60%] truncate rounded-t-[0.875rem] px-5 pt-2 pb-2 text-sm font-medium"
              style={{ marginLeft: `${(posicion % 4) * 9 + 3}%` }}
            >
              {MATERIAS[expediente.materia]} {expediente.referencia}
            </div>
            <details
              name="carpetas"
              open={!cerradas && posicion === 0}
              className="despliega carpeta-cuerpo group rounded-[1.25rem] px-4 pb-5 md:px-6"
            >
              <summary className="flex min-h-19 cursor-pointer list-none items-center justify-between gap-4 rounded-lg py-3 outline-sidebar-ring focus-visible:outline-3 [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 font-titulo text-xl leading-tight font-medium wrap-anywhere md:text-2xl">
                  {expediente.titulo}
                </span>
                <span className="shrink-0 text-sm font-medium">{FASES[expediente.fase]}</span>
              </summary>
              <div className="grid gap-6 rounded-[0.625rem] bg-linear-to-b from-white to-hoja-fin p-5 text-foreground shadow-lg @lg:grid-cols-2 md:p-6">
                <div className="min-w-0">
                  {expediente.proximo && (
                    <div className="mb-5">
                      <p className="text-sm text-muted-foreground">Ahora toca</p>
                      <p className="mt-1 line-clamp-3 text-lg leading-snug font-medium wrap-anywhere">
                        {expediente.proximo.titulo}
                      </p>
                      <p className="mt-1 text-sm font-semibold">
                        {cuandoEs(expediente.proximo.fecha)},{" "}
                        {formatearFecha(expediente.proximo.fecha)}
                      </p>
                    </div>
                  )}
                  <p className="text-sm text-muted-foreground">Lo último</p>
                  <p className="mt-1 line-clamp-4 text-lg leading-snug font-medium wrap-anywhere">
                    {expediente.ultima?.texto ?? "Nada apuntado todavía."}
                  </p>
                  {expediente.ultima && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {formatearFecha(expediente.ultima.fecha)}
                    </p>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm text-muted-foreground">Cliente</p>
                  <p className="mt-1 text-lg">
                    <Link
                      href={`/clientes/${expediente.clientes.id}`}
                      className="underline underline-offset-4 wrap-anywhere"
                    >
                      {expediente.clientes.nombre}
                    </Link>
                  </p>
                  {expediente.clientes.telefono && (
                    <a
                      href={`tel:${expediente.clientes.telefono.replace(/[^\d+]/g, "")}`}
                      className="mt-1 inline-flex min-h-11 items-center gap-2"
                    >
                      <Phone aria-hidden className="size-4" />
                      {expediente.clientes.telefono}
                    </a>
                  )}
                  <Link
                    href={`/expedientes/${expediente.id}`}
                    aria-label={`Abrir carpeta: ${expediente.titulo}`}
                    className="tinta mt-3 flex h-12 w-fit items-center rounded-[0.875rem] px-5 font-medium outline-offset-3 focus-visible:outline-3"
                  >
                    Abrir carpeta
                  </Link>
                </div>
              </div>
            </details>
          </li>
        </ViewTransition>
      ))}
    </ul>
  );
}

/** Carpeta pequeña para la ficha del cliente. */
export function CarpetaPequena({ expediente }: { expediente: ResumenExpediente }) {
  return (
    <ViewTransition name={`carpeta-${expediente.id}`} share="carpeta-abierta" default="none">
      <Link
        href={`/expedientes/${expediente.id}`}
        className={cn(
          "block transition-transform hover:-translate-y-1 rounded-2xl outline-offset-4 focus-visible:outline-3",
          COLOR[expediente.materia],
        )}
      >
        <span className="carpeta-pestana block w-fit rounded-t-[0.875rem] px-4.5 py-2 text-sm font-medium">
          {MATERIAS[expediente.materia]} {expediente.referencia}
        </span>
        <span className="carpeta-cuerpo block min-h-36 rounded-[1.25rem] rounded-tl-none p-5">
          <span className="block font-titulo text-2xl leading-tight font-medium wrap-anywhere">
            {expediente.titulo}
          </span>
          <span className="mt-3 block font-semibold">
            {expediente.estado === "abierto" ? FASES[expediente.fase] : ESTADOS[expediente.estado]}
          </span>
          {expediente.ultima && (
            <span className="mt-1 line-clamp-2 block wrap-anywhere">{expediente.ultima.texto}</span>
          )}
        </span>
      </Link>
    </ViewTransition>
  );
}
