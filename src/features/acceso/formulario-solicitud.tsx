"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Formulario } from "@/components/formulario";
import { Button } from "@/components/ui/button";
import { HORARIOS } from "@/features/accesos/validacion";
import { CAMPO_CRISTAL, CampoCristal, ERROR_CRISTAL } from "./campo-cristal";
import { pedirAcceso } from "./registro";

const ENLACE =
  "rounded-sm underline underline-offset-4 outline-offset-3 outline-sidebar-ring focus-visible:outline-3";

export function FormularioSolicitud({ quien }: { quien: "cliente" | "abogado" }) {
  const [estado, accion, enviando] = useActionState(pedirAcceso.bind(null, quien), null);
  const errores = estado?.errores ?? {};

  if (estado?.enviada) {
    return (
      <div role="status" className="grid gap-5 text-lg">
        <p className="font-titulo text-2xl font-medium">Ya la tenemos.</p>
        {quien === "cliente" ? (
          <>
            <p>
              Te llamaremos en el horario que has elegido. Si podemos llevar tu caso, te daremos un
              código para crear tu cuenta.
            </p>
            <p className="rounded-2xl bg-[#8f1d17] px-5 py-4">
              Si te han despedido o has recibido una carta con un plazo, no esperes: llama hoy a un
              abogado.
            </p>
          </>
        ) : (
          <p>
            La administración del despacho la revisará. Si la acepta, te dará un código para entrar.
          </p>
        )}
        <Link href="/login" className={ENLACE}>
          Volver al principio
        </Link>
      </div>
    );
  }

  return (
    <Formulario accion={accion} estado={estado} className="grid gap-5">
      <CampoCristal
        id="nombre"
        etiqueta="Nombre y apellidos"
        autoComplete="name"
        maxLength={200}
        error={errores.nombre}
      />
      {quien === "cliente" ? (
        <>
          <div className="grid gap-2">
            <label htmlFor="motivo">¿Qué ha pasado?</label>
            <textarea
              id="motivo"
              name="motivo"
              rows={3}
              maxLength={1000}
              placeholder="Una frase basta"
              aria-invalid={errores.motivo ? true : undefined}
              aria-describedby={errores.motivo ? "nota-motivo" : undefined}
              className={`${CAMPO_CRISTAL} h-auto py-3 placeholder:text-[#b4bfd0]`}
            />
            <p id="nota-motivo" className={ERROR_CRISTAL}>
              {errores.motivo}
            </p>
          </div>
          <CampoCristal
            id="telefono"
            etiqueta="Teléfono"
            type="tel"
            autoComplete="tel"
            maxLength={40}
            error={errores.telefono}
          />
          <fieldset aria-describedby={errores.horario ? "nota-horario" : undefined}>
            <legend className="mb-2">¿Cuándo te viene bien que te llamemos?</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {Object.entries(HORARIOS).map(([valor, nombre]) => (
                <label
                  key={valor}
                  className="grid min-h-13 cursor-pointer place-items-center rounded-[0.875rem] border border-white/45 px-3 text-center outline-offset-3 outline-sidebar-ring transition-colors hover:bg-white/10 has-checked:border-white has-checked:bg-white has-checked:font-semibold has-checked:text-foreground has-focus-visible:outline-3"
                >
                  <input type="radio" name="horario" value={valor} className="sr-only" />
                  {nombre}
                </label>
              ))}
            </div>
            <p id="nota-horario" className={`mt-2 ${ERROR_CRISTAL}`}>
              {errores.horario}
            </p>
          </fieldset>
        </>
      ) : (
        <>
          <CampoCristal
            id="correo"
            etiqueta="Correo"
            type="email"
            autoComplete="email"
            maxLength={254}
            error={errores.correo}
          />
          <CampoCristal
            id="colegiacion"
            etiqueta="Número de colegiación"
            maxLength={40}
            error={errores.colegiacion}
          />
        </>
      )}
      <div>
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            name="permiso"
            value="si"
            aria-invalid={errores.permiso ? true : undefined}
            className="size-6 shrink-0 accent-[#e3c574] outline-offset-3 outline-sidebar-ring focus-visible:outline-3"
          />
          Acepto que el despacho use estos datos para responderme
        </label>
        <p className={ERROR_CRISTAL}>{errores.permiso}</p>
      </div>
      <p role="alert" className={ERROR_CRISTAL}>
        {errores.general}
      </p>
      <Button
        type="submit"
        variant="oro"
        size="xl"
        disabled={enviando}
        className="focus-visible:ring-white"
      >
        {enviando ? "Enviando…" : quien === "cliente" ? "Pedir que me llamen" : "Pedir acceso"}
      </Button>
      <p className="text-center">
        {quien === "cliente" ? (
          <Link href="/pedir-acceso?quien=abogado" className={ENLACE}>
            Soy abogado y quiero entrar en el despacho
          </Link>
        ) : (
          <Link href="/pedir-acceso" className={ENLACE}>
            Necesito un abogado
          </Link>
        )}
      </p>
    </Formulario>
  );
}
