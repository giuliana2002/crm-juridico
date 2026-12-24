"use client";

import { useActionState, useState } from "react";
import { AreaTexto, Campo, Formulario, Seleccion } from "@/components/formulario";
import { Button } from "@/components/ui/button";
import { guardarPerfil } from "./acciones";
import type { MiPerfil } from "./datos";
import { FichaAbogado } from "./ficha-abogado";
import { Opciones } from "./opciones";
import { PRESENCIAS, type Presencia } from "./presencia";

/** Perfil de quien trabaja en el despacho. La ficha del lado cambia mientras se escribe. */
export function FormularioPerfil({
  perfil,
  companeros,
  children,
}: {
  perfil: MiPerfil;
  companeros: { id: string; nombre: string; telefono: string | null }[];
  /** La foto, que se guarda aparte. */
  children: React.ReactNode;
}) {
  const [estado, accion, guardando] = useActionState(guardarPerfil, null);
  const [vista, setVista] = useState(perfil);
  const [cambiado, setCambiado] = useState(false);
  const errores = estado?.errores ?? {};
  const suplente = companeros.find(({ id }) => id === vista.suplente_id);

  function alCambiar(evento: React.FormEvent<HTMLElement>) {
    const formulario = (evento.target as HTMLInputElement).form;
    if (!formulario) return;
    const datos = new FormData(formulario);
    const texto = (campo: string) => String(datos.get(campo) ?? "").trim() || null;
    setCambiado(true);
    setVista({
      ...perfil,
      nombre: texto("nombre") ?? "Tu nombre",
      telefono: texto("telefono"),
      especialidad: texto("especialidad"),
      presentacion: texto("presentacion"),
      presencia: datos.get("presencia") as Presencia,
      vuelta_en: texto("vuelta_en"),
      suplente_id: texto("suplente_id"),
    });
  }

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1.6fr_1fr]">
      <div className="hoja rounded-[1.75rem] p-5 text-foreground md:p-8" onChange={alCambiar}>
        {children}
        <Formulario
          accion={(datos) => {
            setCambiado(false);
            accion(datos);
          }}
          estado={estado}
          className="mt-8 grid gap-8"
        >
          <Opciones
            nombre="presencia"
            titulo="¿Cómo estás ahora?"
            opciones={PRESENCIAS}
            actual={perfil.presencia}
            conColor
          />
          {vista.presencia === "vacaciones" && (
            <div className="grid gap-5 sm:grid-cols-2">
              <Campo
                id="vuelta_en"
                etiqueta="Vuelvo el"
                type="date"
                defaultValue={perfil.vuelta_en ?? ""}
                error={errores.vuelta_en}
              />
              {companeros.length > 0 && (
                <Seleccion
                  id="suplente_id"
                  etiqueta="Mientras, atiende"
                  opciones={Object.fromEntries(companeros.map(({ id, nombre }) => [id, nombre]))}
                  vacia="Nadie"
                  defaultValue={perfil.suplente_id ?? ""}
                />
              )}
            </div>
          )}
          <fieldset className="grid gap-5">
            <legend className="mb-4 font-titulo text-2xl font-medium">Tus datos</legend>
            <Campo
              id="nombre"
              etiqueta="Nombre y apellidos"
              autoComplete="name"
              maxLength={200}
              defaultValue={perfil.nombre}
              error={errores.nombre}
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <Campo
                id="colegiacion"
                etiqueta="Colegio y número"
                maxLength={80}
                defaultValue={perfil.colegiacion ?? ""}
                error={errores.colegiacion}
              />
              <Campo
                id="telefono"
                etiqueta="Teléfono para clientes"
                type="tel"
                autoComplete="tel"
                maxLength={40}
                defaultValue={perfil.telefono ?? ""}
                error={errores.telefono}
              />
            </div>
            <Campo
              id="especialidad"
              etiqueta="Especialidad"
              maxLength={100}
              defaultValue={perfil.especialidad ?? ""}
              error={errores.especialidad}
            />
            <AreaTexto
              id="presentacion"
              etiqueta="Preséntate en una frase"
              rows={2}
              maxLength={200}
              defaultValue={perfil.presentacion ?? ""}
              error={errores.presentacion}
            />
          </fieldset>
          <Guardar
            guardando={guardando}
            guardado={!cambiado && Boolean(estado?.guardado)}
            error={errores.general}
          />
        </Formulario>
      </div>
      <aside aria-labelledby="vista" className="lg:sticky lg:top-7">
        <h2 id="vista" className="mb-4 font-titulo text-2xl font-medium">
          Así te ve un cliente
        </h2>
        <FichaAbogado
          persona={{
            ...vista,
            foto_en: perfil.foto_en,
            suplente: suplente?.nombre ?? null,
            suplente_telefono: suplente?.telefono,
          }}
        />
      </aside>
    </div>
  );
}

export function Guardar({
  guardando,
  guardado,
  error,
}: {
  guardando: boolean;
  guardado: boolean;
  error?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button type="submit" size="xl" className="h-12" disabled={guardando}>
        {guardando ? "Guardando…" : "Guardar cambios"}
      </Button>
      <p role="status" className="text-lg font-semibold">
        {guardado && "Guardado"}
      </p>
      <p role="alert" className="font-semibold text-destructive empty:hidden">
        {error}
      </p>
    </div>
  );
}
