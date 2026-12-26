"use client";

import { TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { mirarConflictos } from "./acciones";
import type { Conflictos } from "./conflictos";

type Datos = Parameters<typeof mirarConflictos>[0];
type Resultado = Conflictos | "sin mirar" | "fallo";

/** Busca mientras se escribe, cuando se deja de teclear un momento. */
export function useConflictos() {
  const [resultado, setResultado] = useState<Resultado>("sin mirar");
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);
  const ultima = useRef(0);

  useEffect(() => () => clearTimeout(espera.current), []);

  const mirar = useCallback((datos: Datos) => {
    clearTimeout(espera.current);
    const esta = ++ultima.current;
    espera.current = setTimeout(async () => {
      const nuevo =
        datos.cliente?.trim() || datos.contrario?.trim()
          ? await mirarConflictos(datos).catch(() => "fallo" as const)
          : "sin mirar";
      // Una respuesta lenta no pisa a la de lo último que se escribió.
      if (esta === ultima.current) setResultado(nuevo);
    }, 500);
  }, []);

  return [resultado, mirar] as const;
}

/** Resultado de la búsqueda dentro de un formulario. Avisa, pero no impide guardar. */
export function ResultadoConflicto({ resultado }: { resultado: Resultado }) {
  return (
    <div role="status" className="min-h-7">
      {resultado === "fallo" ? (
        <p className="font-semibold text-destructive">
          No se ha podido comprobar si hay conflicto de intereses.
        </p>
      ) : resultado === "sin mirar" ? null : resultado.clientes.length +
          resultado.expedientes.length ===
        0 ? (
        <p className="text-muted-foreground">
          Conflicto de intereses: ningún nombre coincide en el despacho.
        </p>
      ) : (
        <AvisoConflicto conflictos={resultado} aparte />
      )}
    </div>
  );
}

export function AvisoConflicto({
  conflictos: { clientes, expedientes },
  aparte = false,
  children,
}: {
  conflictos: Conflictos;
  /** Abre los enlaces en otra pestaña, para no perder un formulario a medias. */
  aparte?: boolean;
  children?: React.ReactNode;
}) {
  if (clientes.length + expedientes.length === 0) return null;
  const enlace = {
    className: "font-semibold underline underline-offset-4",
    target: aparte ? "_blank" : undefined,
  };

  return (
    <div className="flex gap-3.5 rounded-2xl border-2 border-dorado bg-[#f6e6bd] p-5 text-foreground">
      <TriangleAlert aria-hidden className="mt-0.5 size-6 shrink-0" />
      <div className="min-w-0 text-lg wrap-anywhere">
        <p className="font-semibold">Puede haber conflicto de intereses</p>
        <ul>
          {clientes.map(({ id, nombre }) => (
            <li key={id} className="mt-1">
              La parte contraria coincide con un cliente del despacho:{" "}
              <Link href={`/clientes/${id}`} {...enlace}>
                {nombre}
              </Link>
              .
            </li>
          ))}
          {expedientes.map(({ id, titulo }) => (
            <li key={id} className="mt-1">
              El cliente coincide con la parte contraria de{" "}
              <Link href={`/expedientes/${id}`} {...enlace}>
                {titulo}
              </Link>
              .
            </li>
          ))}
        </ul>
        <p className="mt-2 text-base">
          {children ?? "Solo se comparan los nombres. Compruébalo antes de aceptar el asunto."}
        </p>
      </div>
    </div>
  );
}
