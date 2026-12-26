"use client";

import { CambiarImagen } from "@/components/cambiar-imagen";
import { AreaTexto, Campo } from "@/components/formulario";
import { Opciones } from "@/features/perfiles/opciones";
import { cambiarLogotipo, guardarDespacho } from "./acciones";
import { Logotipo } from "./marca-despacho";
import { FONDOS, SALUDO, type Fondo } from "./opciones";
import { Panel } from "./panel";

export function FormularioDespacho({
  id,
  nombre,
  saludo,
  color,
  logoEn,
}: {
  id: string;
  nombre: string;
  saludo: string | null;
  color: Fondo;
  logoEn: string | null;
}) {
  return (
    <Panel
      accion={guardarDespacho}
      inicial={{ nombre, saludo: saludo ?? "", color: color as string }}
      fondo={(valores) => valores.color as Fondo}
      antes={
        <div data-fondo={color} className="mb-8">
          <h2 className="mb-3 font-titulo text-2xl font-medium">Logotipo</h2>
          <CambiarImagen
            tipo="logotipo"
            etiqueta="Logotipo del despacho"
            puesta={logoEn !== null}
            accion={cambiarLogotipo}
          >
            <Logotipo
              id={id}
              nombre={nombre}
              logoEn={logoEn}
              className="size-20 rounded-2xl text-3xl"
            />
          </CambiarImagen>
        </div>
      }
      campos={(errores) => (
        <>
          <Campo
            id="nombre"
            etiqueta="Nombre del despacho"
            maxLength={120}
            defaultValue={nombre}
            error={errores.nombre}
          />
          <AreaTexto
            id="saludo"
            etiqueta="Saludo para los clientes"
            rows={2}
            maxLength={200}
            placeholder={SALUDO}
            defaultValue={saludo ?? ""}
            error={errores.saludo}
          />
          <Opciones
            nombre="color"
            titulo="Color"
            ayuda="Lo verá cada cliente, si no elige otro."
            opciones={FONDOS}
            actual={color}
            muestras
          />
        </>
      )}
      vista={(valores) => (
        <>
          <div className="flex items-center gap-3">
            <Logotipo id={id} nombre={valores.nombre || nombre} logoEn={logoEn} />
            <p className="min-w-0 font-titulo text-xl font-medium wrap-anywhere">
              {valores.nombre || nombre}
            </p>
          </div>
          <p className="mt-8 font-titulo text-3xl font-medium">Hola, Elena</p>
          <p className="mt-3 text-lg text-[#d8dfeb] wrap-anywhere">
            {valores.saludo.trim() || SALUDO}
          </p>
        </>
      )}
    />
  );
}
