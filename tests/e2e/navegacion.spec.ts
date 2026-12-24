import { expect, test } from "@playwright/test";

const secciones = ["Clientes", "Expedientes", "Documentos", "Plazos", "Inicio"];

test("se llega a cada sección desde el menú", async ({ page }) => {
  await page.goto("/");
  const menu = page.getByRole("navigation", { name: "Principal" });

  for (const nombre of secciones) {
    await menu.getByRole("link", { name: nombre }).click();
    await expect(page.getByRole("heading", { level: 1, name: nombre === "Inicio" ? /Lucía\./ : nombre })).toBeVisible();

    await expect(menu.locator('[aria-current="page"]')).toHaveText(nombre);
  }
});

test("la página cabe a lo ancho", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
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
  await expect(page.getByRole("heading", { level: 1, name: /Lucía\./ })).toBeVisible();
});

test("volver lleva siempre por donde se vino", async ({ page }) => {
  const volver = page.getByRole("link", { name: /^Volver a/ });
  const menu = page.getByRole("navigation", { name: "Principal" });
  const partes = page.getByRole("navigation", { name: "Partes de la carpeta" });

  await page.goto("/");
  await expect(volver).toHaveCount(0);
  await menu.getByRole("link", { name: "Clientes" }).click();
  await expect(volver).toHaveText("Volver a Inicio");

  await page.getByLabel("¿Quién ha llamado?").fill("quimera");
  await expect(page).toHaveURL(/q=quimera/);
  await page.getByRole("link", { name: /Talleres Quimera/ }).click();
  await expect(volver).toHaveText("Volver a Clientes");

  await page.getByRole("link", { name: /^Civil.*Facturas impagadas/ }).click();
  await expect(volver).toHaveText(/^Volver a Talleres Quimera/);
  await partes.getByRole("link", { name: /Plazos/ }).click();
  await partes.getByRole("link", { name: /Documentos/ }).click();
  await expect(volver).toHaveText("Volver a Resumen");
  await volver.click();
  await expect(partes.locator('[aria-current="page"]')).toHaveText("Resumen");

  await volver.click();
  await expect(page.getByRole("heading", { level: 1, name: /^Talleres Quimera/ })).toBeVisible();
  await volver.click();
  await expect(page).toHaveURL(/\/clientes\?q=quimera/);
  await expect(volver).toHaveText("Volver a Inicio");
});

test("el botón atrás del navegador y «Volver» no se contradicen", async ({ page }) => {
  const volver = page.getByRole("link", { name: /^Volver a/ });
  await page.goto("/expedientes");
  await page.getByRole("link", { name: /^Abrir carpeta/ }).first().click();
  await expect(volver).toHaveText("Volver a Expedientes");
  await page.goBack();
  await expect(volver).toHaveText("Volver a Inicio");
});

test("cada pantalla abierta directamente tiene adónde volver", async ({ page }) => {
  for (const [ruta, texto] of [
    ["/plazos", "Volver a Inicio"],
    ["/clientes/nuevo", "Volver a Clientes"],
    ["/expedientes/nuevo", "Volver a Expedientes"],
  ]) {
    await page.goto(ruta);
    await page.evaluate(() => sessionStorage.clear());
    await page.reload();
    await expect(page.getByRole("link", { name: /^Volver a/ })).toHaveText(texto);
  }
});
