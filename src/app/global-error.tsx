"use client";

import { AlgoHaFallado } from "@/components/algo-ha-fallado";
import "./globals.css";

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
