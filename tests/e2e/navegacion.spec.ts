import { expect, test } from "@playwright/test";

const secciones = ["Clientes", "Expedientes", "Documentos", "Plazos", "Inicio"];

test("se llega a cada sección desde el menú", async ({ page, isMobile }) => {
  await page.goto("/");
  const menu = page.getByRole("navigation", { name: "Principal" });

  for (const nombre of secciones) {
    if (isMobile) await page.getByRole("button", { name: "Abrir menú" }).click();
    await menu.getByRole("link", { name: nombre }).click();
    await expect(page.getByRole("heading", { level: 1, name: nombre })).toBeVisible();

    if (isMobile) {
      await expect(menu).toBeHidden();
    } else {
      await expect(menu.locator('[aria-current="page"]')).toHaveText(nombre);
    }
  }
});

test("la página cabe a lo ancho", async ({ page }) => {
  await page.goto("/expedientes");
  const sobra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(sobra).toBe(0);
});

test("una dirección que no existe ofrece volver a Inicio", async ({ page }) => {
  const respuesta = await page.goto("/no-existe");
  expect(respuesta?.status()).toBe(404);
  await page.getByRole("link", { name: "Ir a Inicio" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Inicio" })).toBeVisible();
});
