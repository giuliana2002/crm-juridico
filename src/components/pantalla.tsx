import { ViewTransition } from "react";

const MOVIMIENTO = { atras: "atras", seccion: "seccion", default: "adelante" };

export function Pantalla({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter={MOVIMIENTO} exit={MOVIMIENTO} default="none">
      {children}
    </ViewTransition>
  );
}
