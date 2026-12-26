"use client";

import { useActionState, useState } from "react";
import { Formulario } from "@/components/formulario";
import type { EstadoPerfil } from "@/features/perfiles/acciones";
import { Guardar } from "@/features/perfiles/formulario-perfil";
import type { Fondo } from "./opciones";

type Errores = NonNullable<NonNullable<EstadoPerfil>["errores"]>;

/** Las opciones a un lado y, al otro, cómo queda mientras se elige. */
export function Panel<Valores extends Record<string, string>>({
  accion,
  inicial,
  antes,
  campos,
  fondo,
  vista,
}: {
  accion: (anterior: EstadoPerfil, formulario: FormData) => Promise<EstadoPerfil>;
  inicial: Valores;
  /** Lo que se guarda aparte, encima del formulario. */
  antes?: React.ReactNode;
  campos: (errores: Errores) => React.ReactNode;
  fondo: (valores: Valores) => Fondo;
  vista: (valores: Valores) => React.ReactNode;
}) {
  const [estado, enviar, guardando] = useActionState(accion, null);
  const [valores, setValores] = useState(inicial);
  const [cambiado, setCambiado] = useState(false);
  const errores = estado?.errores ?? {};

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1.25fr_1fr]">
      <div className="hoja rounded-[1.75rem] p-5 text-foreground md:p-8">
        {antes}
        <div
          onChange={(evento) => {
            const { name, value } = evento.target as unknown as HTMLInputElement;
            setCambiado(true);
            setValores((anteriores) => ({ ...anteriores, [name]: value }));
          }}
        >
          <Formulario
            accion={(datos) => {
              setCambiado(false);
              enviar(datos);
            }}
            estado={estado}
            className="grid gap-8"
          >
            {campos(errores)}
            <Guardar
              guardando={guardando}
              guardado={!cambiado && Boolean(estado?.guardado)}
              error={errores.general}
            />
          </Formulario>
        </div>
      </div>
      <aside aria-labelledby="vista" className="lg:sticky lg:top-7">
        <h2 id="vista" className="mb-4 font-titulo text-2xl font-medium">
          Así queda
        </h2>
        <div
          data-fondo={fondo(valores)}
          className="noche rounded-[1.75rem] p-6 text-white ring-1 ring-white/30 md:p-8"
        >
          {vista(valores)}
        </div>
      </aside>
    </div>
  );
}
