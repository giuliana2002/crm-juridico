"use client";

import { Check, Undo2 } from "lucide-react";
import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";

/** Al pulsarlo se marca en el momento, sin esperar a que se guarde. */
export function BotonHecho({ titulo, hecho }: { titulo: string; hecho: boolean }) {
  const { pending: guardando } = useFormStatus();
  const Icono = hecho ? Undo2 : Check;
  const texto = hecho ? "Deshacer" : "Marcar como hecho";

  return (
    <button
      type="submit"
      disabled={guardando}
      aria-label={`${texto}: ${titulo}`}
      className={cn(
        "flex h-12 items-center gap-2.5 rounded-[0.875rem] border border-input bg-white px-4 font-medium text-foreground outline-offset-3 transition duration-200 hover:bg-secondary focus-visible:outline-3 active:scale-97",
        guardando && !hecho && "border-dorado bg-[#f3d781] hover:bg-[#f3d781]",
      )}
    >
      <Icono aria-hidden className={cn("size-5 transition-transform", guardando && "scale-125")} />
      {texto}
    </button>
  );
}
