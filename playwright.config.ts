import { defineConfig, devices } from "@playwright/test";
import { cargarEntornoDePruebas } from "./tests/entorno-pruebas.ts";

cargarEntornoDePruebas();

const puerto = 3100;
const SESION = "playwright/.auth/demo.json";

export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: `http://localhost:${puerto}`, locale: "es-ES", timezoneId: "Europe/Madrid" },
  projects: [
    { name: "sesion", testMatch: "sesion.setup.ts" },
    {
      name: "ordenador",
      use: { ...devices["Desktop Chrome"], storageState: SESION },
      dependencies: ["sesion"],
    },
    {
      name: "movil",
      use: { ...devices["Pixel 7"], storageState: SESION },
      dependencies: ["sesion"],
    },
  ],
  webServer: {
    command: `npm run build && npm run start -- --port ${puerto}`,
    url: `http://localhost:${puerto}`,
    timeout: 180_000,
  },
});
