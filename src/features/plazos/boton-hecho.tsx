"use client";

import { Check, Undo2 } from "lucide-react";
import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";

/** Al pulsarlo se marca en el momento, sin esperar a que se guarde. */
export function BotonHecho({
  titulo,
  hecho,
  pequeno = false,
}: {
  titulo: string;
  hecho: boolean;
  pequeno?: boolean;
}) {
  const { pending: guardando } = useFormStatus();
  const Icono = hecho ? Undo2 : Check;
  const texto = hecho ? "Deshacer" : "Marcar como hecho";

  return (
    <button
      type="submit"
      disabled={guardando}
      aria-label={`${texto}: ${titulo}`}
      className={cn(
        "flex items-center border border-input bg-white font-medium text-foreground outline-offset-3 transition duration-200 hover:bg-secondary focus-visible:outline-3 active:scale-97",
        pequeno ? "h-11 gap-2 rounded-xl px-3 text-sm" : "h-12 gap-2.5 rounded-[0.875rem] px-4",
        guardando && !hecho && "border-dorado bg-[#f3d781] hover:bg-[#f3d781]",
      )}
    >
      <Icono aria-hidden className={cn("size-5 transition-transform", guardando && "scale-125")} />
      {texto}
    </button>
  );
}
