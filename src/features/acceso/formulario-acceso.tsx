"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { entrar } from "./acciones";

export function FormularioAcceso({ siguiente }: { siguiente?: string }) {
  const [estado, accion, enviando] = useActionState(entrar, null);

  return (
    <form action={accion} className="grid gap-5">
      {siguiente && <input type="hidden" name="siguiente" value={siguiente} />}
      <div className="grid gap-2">
        <Label htmlFor="correo" className="text-base">
          Correo electrónico
        </Label>
        <Input
          id="correo"
          name="correo"
          type="email"
          autoComplete="username"
          required
          defaultValue={estado?.correo}
          className="h-11 text-base md:text-base"
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="contrasena" className="text-base">
          Contraseña
        </Label>
        <Input
          id="contrasena"
          name="contrasena"
          type="password"
          autoComplete="current-password"
          required
          className="h-11 text-base md:text-base"
        />
      </div>
      <p role="alert" className="font-semibold text-destructive empty:hidden">
        {estado?.error}
      </p>
      <Button type="submit" disabled={enviando} className="h-11 text-base">
        {enviando ? "Entrando…" : "Entrar"}
      </Button>
    </form>
  );
}
