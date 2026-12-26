"use client";

import { AlgoHaFallado } from "@/components/algo-ha-fallado";
import "./globals.css";

/** Solo si falla la página que envuelve a todas; por eso trae su propio `html`. */
export default function GlobalError() {
  return (
    <html lang="es">
      <body>
        <title>Algo no ha ido bien</title>
        <AlgoHaFallado />
      </body>
    </html>
  );
}
