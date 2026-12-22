"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registrarse } from "./acciones";

const campos = [
  { id: "nombre", nombre: "Tu nombre", tipo: "text", autoComplete: "name" },
  { id: "despacho", nombre: "Nombre del despacho", tipo: "text", autoComplete: "organization" },
  { id: "correo", nombre: "Correo electrónico", tipo: "email", autoComplete: "username" },
] as const;

export function FormularioRegistro() {
  const [estado, accion, enviando] = useActionState(registrarse, null);

  return (
    <form action={accion} className="grid gap-5">
      {campos.map(({ id, nombre, tipo, autoComplete }) => (
        <div key={id} className="grid gap-2">
          <Label htmlFor={id} className="text-base">
            {nombre}
          </Label>
          <Input
            id={id}
            name={id}
            type={tipo}
            autoComplete={autoComplete}
            required
            maxLength={200}
            defaultValue={estado?.campos[id]}
            className="h-11 text-base md:text-base"
          />
        </div>
      ))}
      <div className="grid gap-2">
        <Label htmlFor="contrasena" className="text-base">
          Contraseña
        </Label>
        <Input
          id="contrasena"
          name="contrasena"
          type="password"
          autoComplete="new-password"
          required
          minLength={12}
          aria-describedby="ayuda-contrasena"
          className="h-11 text-base md:text-base"
        />
        <p id="ayuda-contrasena" className="text-sm text-muted-foreground">
          Al menos 12 caracteres.
        </p>
      </div>
      <p role="alert" className="font-semibold text-destructive empty:hidden">
        {estado?.error}
      </p>
      <Button type="submit" disabled={enviando} className="h-11 text-base">
        {enviando ? "Creando…" : "Crear cuenta"}
      </Button>
    </form>
  );
}
