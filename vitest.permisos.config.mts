import { defineConfig } from "vitest/config";
import { cargarEntornoDePruebas } from "./tests/entorno-pruebas.ts";

cargarEntornoDePruebas();

export default defineConfig({
  test: { include: ["tests/permisos/**/*.test.ts"] },
});
