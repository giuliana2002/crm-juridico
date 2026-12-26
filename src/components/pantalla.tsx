import { ViewTransition } from "react";

const MOVIMIENTO = { atras: "atras", seccion: "seccion", default: "adelante" };

/** Anima la entrada y la salida de una pantalla: avanzar, volver o cambiar de sección. */
export function Pantalla({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter={MOVIMIENTO} exit={MOVIMIENTO} default="none">
      {children}
    </ViewTransition>
  );
}
