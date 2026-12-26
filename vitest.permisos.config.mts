import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { cargarEntornoDePruebas } from "./tests/entorno-pruebas.ts";

cargarEntornoDePruebas();

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: { include: ["tests/permisos/**/*.test.ts"] },
});
