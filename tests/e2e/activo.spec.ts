import { expect, test } from "@playwright/test";

test.use({ storageState: { cookies: [], origins: [] } });

test("la consulta diaria funciona sin sesión y llega a la base de datos", async ({ request }) => {
  const respuesta = await request.get("/api/cron/activo", { maxRedirects: 0 });
  expect(respuesta.status()).toBe(200);
  expect(await respuesta.json()).toEqual({ activo: true });
});
