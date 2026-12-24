"use client";

import { Campo } from "@/components/formulario";
import { Opciones } from "@/features/perfiles/opciones";
import { guardarManera } from "./acciones";
import { CANALES, FONDOS, LETRAS, type Canal, type Fondo, type Letra } from "./opciones";
import { Panel } from "./panel";

const AUMENTO: Record<Letra, string> = { normal: "100%", grande: "115%", enorme: "130%" };

/** Lo que cada cliente pone a su gusto. */
export function FormularioManera({
  nombre,
  trato,
  letra,
  fondo,
  avisarPor,
  colorDespacho,
}: {
  /** El nombre de pila, que es como se le llama si no dice otra cosa. */
  nombre: string;
  trato: string | null;
  letra: Letra;
  fondo: Fondo | null;
  avisarPor: Canal | null;
  colorDespacho: Fondo;
}) {
  return (
    <Panel
      accion={guardarManera}
      inicial={{ trato: trato ?? "", letra: letra as string, fondo: (fondo ?? "") as string }}
      fondo={(valores) => (valores.fondo || colorDespacho) as Fondo}
      campos={(errores) => (
        <>
          <Opciones
            nombre="letra"
            titulo="Tamaño de la letra"
            ayuda="Cambia en todas tus pantallas."
            opciones={LETRAS}
            actual={letra}
          />
          <Campo
            id="trato"
            etiqueta="¿Cómo te llamamos?"
            placeholder={nombre}
            maxLength={80}
            defaultValue={trato ?? ""}
            error={errores.trato}
          />
          <div data-fondo={colorDespacho}>
            <Opciones
              nombre="fondo"
              titulo="Fondo"
              opciones={{ "": "El del despacho", ...FONDOS }}
              actual={fondo ?? ""}
              muestras
            />
          </div>
          <Opciones
            nombre="avisar_por"
            titulo="¿Cómo prefieres que te avisen?"
            ayuda="Tu despacho lo verá en tu ficha."
            opciones={CANALES}
            actual={avisarPor}
          />
        </>
      )}
      vista={(valores) => {
        const aumento = AUMENTO[valores.letra as Letra];
        const actual = AUMENTO[letra];
        return (
          // La página ya lleva el tamaño guardado: aquí solo se añade la diferencia.
          <div style={{ zoom: parseFloat(aumento) / parseFloat(actual) }}>
            <p className="font-titulo text-3xl font-medium wrap-anywhere">
              Hola, {valores.trato.trim() || nombre}
            </p>
            <p className="mt-3 text-lg text-[#d8dfeb]">Aquí verás cómo va tu asunto.</p>
          </div>
        );
      }}
    />
  );
}
