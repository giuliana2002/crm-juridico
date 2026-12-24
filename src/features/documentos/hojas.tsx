import type { Route } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { formatearFecha } from "@/lib/fechas";
import { formatearTamano, nombreTipo } from "./archivo";
import type { Documento } from "./datos";
import { Subida } from "./subida";

/** Documentos como hojas de papel. Con `origen` se indica de quién es cada una. */
export function Hojas({
  documentos,
  origen = false,
}: {
  documentos: Documento[];
  origen?: boolean;
}) {
  return (
    <ul
      aria-label="Documentos"
      className="grid grid-cols-[repeat(auto-fill,minmax(min(9.5rem,42%),1fr))] gap-x-5 gap-y-7"
    >
      {documentos.map((documento) => (
        <li key={documento.id} className="min-w-0">
          <Link
            href={`/documentos/${documento.id}`}
            className="group block rounded-sm outline-offset-4 focus-visible:outline-3"
          >
            <ViewTransition name={`documento-${documento.id}`} share="hoja-abierta" default="none">
              <span
                aria-hidden
                className="flex aspect-[3/3.4] flex-col gap-2 rounded-[0.25rem_1.375rem_0.25rem_0.25rem] bg-white p-4 shadow-[0_0_0_1px_rgb(16_38_84/0.07),0_2px_4px_rgb(16_38_84/0.08),0_22px_34px_-16px_rgb(16_38_84/0.35)] transition-transform group-hover:-translate-y-1"
              >
                <span className="mb-2 text-sm font-semibold">{nombreTipo(documento.nombre)}</span>
                {["w-11/12", "w-full", "w-4/5", "w-3/5", "w-11/12", "w-2/5"].map((ancho, linea) => (
                  <span key={linea} className={`h-1 rounded-full bg-[#c5cedb] ${ancho}`} />
                ))}
              </span>
            </ViewTransition>
            <span className="mt-3 line-clamp-3 leading-snug font-medium wrap-anywhere">
              {documento.nombre}
            </span>
            <span className="mt-1 block text-sm text-muted-foreground">
              {formatearFecha(documento.creado_en)}, {formatearTamano(documento.tamano)}
            </span>
            {origen && (
              <span className="mt-0.5 block text-sm text-muted-foreground wrap-anywhere">
                {documento.expediente ?? documento.cliente}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Subida y listado de los documentos de un cliente o de un expediente. */
export function Documentos({
  documentos,
  total,
  clienteId,
  expedienteId,
}: {
  documentos: Documento[];
  total: number;
  clienteId: string;
  expedienteId?: string;
}) {
  return (
    <div className="grid gap-8">
      <Subida clienteId={clienteId} expedienteId={expedienteId} />
      {documentos.length > 0 && <Hojas documentos={documentos} origen={!expedienteId} />}
      {total > documentos.length && (
        <p>
          Se ven los {documentos.length} más recientes de {total}.{" "}
          <Link href={"/documentos" as Route} className="underline underline-offset-4">
            Busca el resto en Documentos
          </Link>
          .
        </p>
      )}
    </div>
  );
}
