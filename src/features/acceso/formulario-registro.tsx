"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Formulario } from "@/components/formulario";
import { Button } from "@/components/ui/button";
import { Logotipo } from "@/features/personalizar/marca-despacho";
import { CampoCristal, ERROR_CRISTAL } from "./campo-cristal";
import { MarcoAcceso } from "./marco";
import { comprobarCodigo, crearCuenta, type Invitado } from "./registro";

/** Primero el código; si vale, los datos de la cuenta. */
export function FormularioRegistro() {
  const [estado, accion, comprobando] = useActionState(comprobarCodigo, null);
  if (estado?.invitado) return <Cuenta invitado={estado.invitado} />;

  return (
    <MarcoAcceso titulo="Escribe tu código" texto="Te lo ha dado el despacho. Sirve una sola vez.">
      <Formulario accion={accion} estado={estado} className="mx-auto grid max-w-md gap-5">
        <CampoCristal
          id="codigo"
          etiqueta="Código"
          placeholder="CL-0000-0000"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={40}
          error={estado?.error}
        />
        <Button
          type="submit"
          variant="oro"
          size="xl"
          disabled={comprobando}
          className="focus-visible:ring-white"
        >
          {comprobando ? "Comprobando…" : "Continuar"}
        </Button>
        <p className="text-center">
          <Link
            href="/pedir-acceso"
            className="rounded-sm underline underline-offset-4 outline-offset-3 outline-sidebar-ring focus-visible:outline-3"
          >
            No tengo código
          </Link>
        </p>
      </Formulario>
    </MarcoAcceso>
  );
}

function Cuenta({ invitado }: { invitado: Invitado }) {
  const [estado, accion, creando] = useActionState(crearCuenta, null);
  const errores = estado?.errores ?? {};

  if (estado?.porConfirmar) {
    return (
      <MarcoAcceso
        titulo="Confirma tu correo"
        texto={`Hemos enviado un enlace a ${estado.porConfirmar}. Ábrelo para entrar. Si no lo ves, mira en el correo no deseado.`}
      >
        {null}
      </MarcoAcceso>
    );
  }

  return (
    <MarcoAcceso titulo="Crea tu cuenta" texto={`Te ha invitado ${invitado.despacho}.`}>
      <div
        data-fondo={invitado.color}
        className="mx-auto -mt-2 mb-7 grid max-w-md justify-items-center gap-3 text-center"
      >
        <Logotipo
          id={invitado.despacho_id}
          nombre={invitado.despacho}
          logoEn={invitado.logo_en}
          className="size-16 rounded-2xl text-2xl"
        />
        {invitado.papel === "cliente" && invitado.saludo && (
          <p className="text-lg wrap-anywhere">{invitado.saludo}</p>
        )}
      </div>
      <Formulario accion={accion} estado={estado} className="mx-auto grid max-w-md gap-5">
        <input type="hidden" name="codigo" value={invitado.codigo} />
        <CampoCristal
          id="nombre"
          etiqueta="Nombre y apellidos"
          autoComplete="name"
          maxLength={200}
          defaultValue={invitado.nombre}
          error={errores.nombre}
        />
        <CampoCristal
          id="correo"
          etiqueta="Correo"
          type="email"
          autoComplete="username"
          maxLength={254}
          error={errores.correo}
        />
        <CampoCristal
          id="contrasena"
          etiqueta="Contraseña"
          type="password"
          autoComplete="new-password"
          maxLength={72}
          ayuda="Doce caracteres o más."
          error={errores.contrasena}
        />
        <p role="alert" className={ERROR_CRISTAL}>
          {errores.general}
        </p>
        <Button
          type="submit"
          variant="oro"
          size="xl"
          disabled={creando}
          className="focus-visible:ring-white"
        >
          {creando ? "Creando…" : "Crear cuenta"}
        </Button>
      </Formulario>
    </MarcoAcceso>
  );
}
