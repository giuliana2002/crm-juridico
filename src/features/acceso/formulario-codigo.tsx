"use client";

import { useActionState } from "react";
import { Formulario } from "@/components/formulario";
import { Button } from "@/components/ui/button";
import { darSegundoPaso } from "./acciones";
import { CampoCristal } from "./campo-cristal";

export function FormularioCodigo({ siguiente }: { siguiente?: string }) {
  const [estado, accion, enviando] = useActionState(darSegundoPaso, null);

  return (
    <Formulario accion={accion} estado={estado} className="grid gap-5">
      {siguiente && <input type="hidden" name="siguiente" value={siguiente} />}
      <CampoCristal
        id="codigo"
        etiqueta="Código de seis cifras"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={7}
        autoFocus
        error={estado?.error}
      />
      <Button
        type="submit"
        variant="oro"
        size="xl"
        disabled={enviando}
        className="focus-visible:ring-white"
      >
        {enviando ? "Comprobando…" : "Entrar"}
      </Button>
    </Formulario>
  );
}
