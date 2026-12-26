"use client";

import { useActionState } from "react";
import { Campo, Formulario } from "@/components/formulario";
import { Button } from "@/components/ui/button";
import {
  confirmarSegundoPaso,
  empezarSegundoPaso,
  quitarSegundoPaso,
} from "./acciones-segundo-paso";

/** Pone o quita el código del móvil que se pide después de la contraseña. */
export function SegundoPaso({ puesto, compartida }: { puesto: boolean; compartida: boolean }) {
  return (
    <section aria-labelledby="segundo-paso" className="mt-12 max-w-[60ch]">
      <h2 id="segundo-paso" className="mb-3 font-titulo text-2xl font-medium">
        Segundo paso al entrar
      </h2>
      <p className="mb-6 text-lg text-suave">
        {puesto
          ? "Está puesto. Además de la contraseña, te pedimos un código de tu móvil."
          : "Además de la contraseña, te pediremos un código de tu móvil. Así nadie entra aunque la averigüe."}
      </p>
      {compartida ? (
        <p className="text-lg">
          Esta cuenta de prueba la usan varias personas, así que aquí no se puede poner.
        </p>
      ) : puesto ? (
        <Quitar />
      ) : (
        <Poner />
      )}
    </section>
  );
}

function Poner() {
  const [alta, empezar, empezando] = useActionState(empezarSegundoPaso, null);
  const [estado, confirmar, confirmando] = useActionState(confirmarSegundoPaso, null);

  if (!alta?.factor) {
    return (
      <form action={empezar}>
        <Button type="submit" size="xl" className="h-12" disabled={empezando}>
          {empezando ? "Preparando…" : "Poner el segundo paso"}
        </Button>
        <Aviso texto={alta?.error} />
      </form>
    );
  }
  return (
    <Formulario
      accion={confirmar}
      estado={estado}
      className="grid gap-5 rounded-2xl bg-white p-6 text-foreground"
    >
      <p className="text-lg">
        Escanea este dibujo con una aplicación de códigos, como Google Authenticator, y escribe las
        seis cifras que te enseñe.
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={alta.factor.qr} alt="Código para escanear con el móvil" className="size-52" />
      <p>
        ¿No puedes escanearlo? Escribe esta clave en la aplicación:{" "}
        <strong className="break-all">{alta.factor.secreto}</strong>
      </p>
      <input type="hidden" name="factor" value={alta.factor.id} />
      <CampoCodigo error={estado?.error} />
      <Button type="submit" size="xl" className="h-12 justify-self-start" disabled={confirmando}>
        {confirmando ? "Comprobando…" : "Confirmar"}
      </Button>
    </Formulario>
  );
}

function Quitar() {
  const [estado, accion, quitando] = useActionState(quitarSegundoPaso, null);
  return (
    <Formulario
      accion={accion}
      estado={estado}
      className="grid gap-5 rounded-2xl bg-white p-6 text-foreground"
    >
      <CampoCodigo error={estado?.error} />
      <Button
        type="submit"
        variant="outline"
        size="xl"
        className="h-12 justify-self-start"
        disabled={quitando}
      >
        {quitando ? "Quitando…" : "Quitar el segundo paso"}
      </Button>
    </Formulario>
  );
}

function CampoCodigo({ error }: { error?: string }) {
  return (
    <Campo
      id="codigo"
      etiqueta="Código de seis cifras"
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={7}
      error={error}
    />
  );
}

function Aviso({ texto }: { texto?: string }) {
  return (
    <p role="alert" className="mt-3 font-semibold empty:hidden">
      {texto}
    </p>
  );
}
