import Link from "next/link";
import { FASES } from "@/features/expedientes/validacion";
import { fechaYHora } from "@/features/plazos/lista";
import { cuandoEs, estadoPlazo, formatearFecha } from "@/lib/fechas";
import { cn } from "@/lib/utils";
import type { AsuntoLlamada } from "./llamada";

const VISIBLES = 3;

/** Lo que hay que saber para contestar sin abrir ninguna carpeta. */
export function ResumenLlamada({ asuntos }: { asuntos: AsuntoLlamada[] }) {
  if (asuntos.length === 0) {
    return <p className="mt-3 text-lg">No tiene ningún asunto abierto.</p>;
  }
  const resto = asuntos.length - VISIBLES;

  return (
    <>
      <ul className="mt-4 grid gap-6">
        {asuntos.slice(0, VISIBLES).map(({ id, titulo, fase, ultima, vence, papeles }) => (
          <li key={id}>
            <h3 className="text-xl font-semibold wrap-anywhere">
              <Link href={`/expedientes/${id}`} className="underline underline-offset-4">
                {titulo}
              </Link>
            </h3>
            <dl className="mt-1.5">
              <Linea nombre="Cómo va">
                En fase de {FASES[fase].toLowerCase()}.
                {ultima && (
                  <span className="line-clamp-2">
                    {formatearFecha(ultima.fecha)}: {ultima.texto}
                  </span>
                )}
              </Linea>
              <Linea nombre="Qué vence">
                {vence ? (
                  <>
                    <span
                      className={cn(
                        "font-semibold",
                        estadoPlazo(vence.fecha) === "vencido" && "text-destructive",
                      )}
                    >
                      {cuandoEs(vence.fecha)}
                    </span>
                    : {vence.titulo} ({fechaYHora(vence)})
                  </>
                ) : (
                  "Nada apuntado"
                )}
              </Linea>
              <Linea nombre="Qué papel falta">
                {papeles.length > 0 ? papeles.join(". ") : "Ninguno apuntado"}
              </Linea>
            </dl>
          </li>
        ))}
      </ul>
      {resto > 0 && (
        <p className="mt-5 text-muted-foreground">
          {resto === 1 ? "Y otro asunto abierto" : `Y otros ${resto} asuntos abiertos`}, más abajo.
        </p>
      )}
    </>
  );
}

function Linea({ nombre, children }: { nombre: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-[#d5dce6] py-2.5 sm:flex sm:gap-5">
      <dt className="shrink-0 text-muted-foreground sm:w-36">{nombre}</dt>
      <dd className="min-w-0 text-lg wrap-anywhere">{children}</dd>
    </div>
  );
}
