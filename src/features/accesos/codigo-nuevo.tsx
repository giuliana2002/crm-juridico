"use client";

import { Check, Copy } from "lucide-react";
import { createContext, use, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

type Nuevo = { codigo: string; nombre: string };
const Contexto = createContext<(nuevo: Nuevo) => void>(() => {});

/** Enseña un código recién creado. */
export const useCodigoNuevo = () => use(Contexto);

/** El código se ve solo esta vez: en la base de datos no queda guardado. */
export function CodigoNuevo({ children }: { children: React.ReactNode }) {
  const [nuevo, setNuevo] = useState<Nuevo | null>(null);
  const [copiado, setCopiado] = useState(false);
  const ventana = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (nuevo && !ventana.current?.open) ventana.current?.showModal();
  }, [nuevo]);

  return (
    <Contexto value={setNuevo}>
      {children}
      <dialog
        ref={ventana}
        aria-labelledby="titulo-codigo"
        onClose={() => {
          setNuevo(null);
          setCopiado(false);
        }}
        className="aparece hoja m-auto w-[min(30rem,calc(100vw-1.5rem))] rounded-[1.625rem] p-6 text-foreground backdrop:bg-[#020816]/60 backdrop:backdrop-blur-sm md:p-8"
      >
        <h2 id="titulo-codigo" className="font-titulo text-2xl font-medium text-balance">
          Dale este código a {nuevo?.nombre}
        </h2>
        <p className="tinta mt-5 rounded-2xl px-4 py-5 text-center font-titulo text-3xl font-medium tracking-wider tabular-nums sm:text-4xl">
          {nuevo?.codigo}
        </p>
        <p className="mt-4 text-lg">
          Con él crea su cuenta en «Tengo un código». Sirve una vez y caduca en siete días.
        </p>
        <p className="mt-2 text-muted-foreground">
          Apúntalo antes de cerrar. Si se pierde, puedes crear otro.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            size="xl"
            className="h-12"
            onClick={async () => {
              if (!nuevo) return;
              try {
                await navigator.clipboard.writeText(nuevo.codigo);
                setCopiado(true);
              } catch {
                // Sin permiso para copiar, el código sigue a la vista.
              }
            }}
          >
            {copiado ? <Check aria-hidden /> : <Copy aria-hidden />}
            <span aria-live="polite">{copiado ? "Copiado" : "Copiar"}</span>
          </Button>
          <Button
            size="xl"
            variant="outline"
            className="h-12"
            onClick={() => ventana.current?.close()}
          >
            Cerrar
          </Button>
        </div>
      </dialog>
    </Contexto>
  );
}
