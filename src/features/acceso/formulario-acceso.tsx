"use client";

import { Eye, EyeOff } from "lucide-react";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { OlvidarCamino } from "@/features/navegacion/volver";
import { entrar } from "./acciones";

const CAMPO =
  "h-14 w-full rounded-[0.875rem] border border-white/45 bg-white/8 px-4.5 text-lg text-white outline-offset-3 outline-sidebar-ring focus-visible:outline-3";

export function FormularioAcceso({ siguiente }: { siguiente?: string }) {
  const [estado, accion, enviando] = useActionState(entrar, null);
  const [visible, setVisible] = useState(false);
  const Ojo = visible ? EyeOff : Eye;

  return (
    <form action={accion} className="grid gap-5">
      <OlvidarCamino />
      {siguiente && <input type="hidden" name="siguiente" value={siguiente} />}
      <div className="grid gap-2">
        <label htmlFor="correo">Correo electrónico</label>
        <input
          id="correo"
          name="correo"
          type="email"
          autoComplete="username"
          required
          defaultValue={estado?.correo}
          className={CAMPO}
        />
      </div>
      <div className="grid gap-2">
        <label htmlFor="contrasena">Contraseña</label>
        <div className="relative">
          <input
            id="contrasena"
            name="contrasena"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            required
            className={`${CAMPO} pr-15`}
          />
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? "Ocultar la clave" : "Mostrar la clave"}
            className="absolute top-1.5 right-1.5 grid size-11 place-items-center rounded-lg outline-sidebar-ring hover:bg-white/10 focus-visible:outline-3"
          >
            <Ojo aria-hidden className="size-5.5" />
          </button>
        </div>
      </div>
      <p role="alert" className="font-semibold text-[#ffc9c2] empty:hidden">
        {estado?.error}
      </p>
      <Button type="submit" variant="oro" size="xl" disabled={enviando} className="mt-2 focus-visible:ring-white">
        {enviando ? "Entrando…" : "Entrar"}
      </Button>
    </form>
  );
}
