"use client";

import { useState, useTransition } from "react";
import { Campo, Seleccion } from "@/components/formulario";
import { Button } from "@/components/ui/button";
import { invitar } from "./acciones";
import { useCodigoNuevo } from "./codigo-nuevo";

const QUIEN = { cliente: "Cliente", abogado: "Abogado" };

export function FormularioInvitar({ fichas }: { fichas: { id: string; nombre: string }[] }) {
  const [papel, setPapel] = useState<keyof typeof QUIEN>("cliente");
  const [ficha, setFicha] = useState("");
  const [nombre, setNombre] = useState("");
  const [error, setError] = useState<string>();
  const [creando, empezar] = useTransition();
  const ensenar = useCodigoNuevo();
  const conFicha = papel === "cliente" && ficha !== "";

  function enviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    empezar(async () => {
      const respuesta = await invitar(null, datos);
      setError(respuesta.error);
      if (!respuesta.codigo) return;
      const elegida = conFicha ? fichas.find(({ id }) => id === ficha)?.nombre : undefined;
      ensenar({ codigo: respuesta.codigo, nombre: elegida ?? nombre.trim() });
      setFicha("");
      setNombre("");
    });
  }

  return (
    <form onSubmit={enviar} noValidate className="mt-4 grid gap-5">
      <fieldset className="grid grid-cols-2 gap-2">
        <legend className="sr-only">Qué será</legend>
        {Object.entries(QUIEN).map(([valor, texto]) => (
          <label
            key={valor}
            className="grid min-h-12 cursor-pointer place-items-center rounded-xl border border-input bg-white text-lg outline-offset-3 has-checked:border-foreground has-checked:bg-foreground has-checked:text-white has-focus-visible:outline-3"
          >
            <input
              type="radio"
              name="papel"
              value={valor}
              checked={papel === valor}
              onChange={() => {
                setPapel(valor as keyof typeof QUIEN);
                setError(undefined);
              }}
              className="sr-only"
            />
            {texto}
          </label>
        ))}
      </fieldset>
      {papel === "cliente" && fichas.length > 0 && (
        <Seleccion
          id="ficha"
          etiqueta="Su ficha"
          opciones={Object.fromEntries(fichas.map(({ id, nombre }) => [id, nombre]))}
          vacia="Todavía no tiene, abrir una"
          value={ficha}
          onChange={(evento) => {
            setFicha(evento.target.value);
            setError(undefined);
          }}
        />
      )}
      {!conFicha && (
        <Campo
          id="nombre"
          etiqueta="Nombre y apellidos"
          maxLength={200}
          value={nombre}
          onChange={(evento) => setNombre(evento.target.value)}
          error={error}
        />
      )}
      {conFicha && error && (
        <p role="alert" className="font-semibold text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" size="xl" className="h-12" disabled={creando}>
        {creando ? "Creando…" : "Crear código"}
      </Button>
    </form>
  );
}
