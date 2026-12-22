import { defineConfig, devices } from "@playwright/test";

const puerto = 3100;

export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: `http://localhost:${puerto}`, locale: "es-ES", timezoneId: "Europe/Madrid" },
  projects: [
    { name: "ordenador", use: { ...devices["Desktop Chrome"] } },
    { name: "movil", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `npm run build && npm run start -- --port ${puerto}`,
    url: `http://localhost:${puerto}`,
    timeout: 180_000,
  },
});
