import { expect, test } from "@playwright/test";

test("con Ctrl+K, las flechas e Intro se llega a una ficha", async ({ page }) => {
  await page.goto("/documentos");
  const ventana = page.getByRole("dialog", { name: "Buscar" });
  // El atajo no responde hasta que la página termina de cargar.
  await expect(async () => {
    await page.keyboard.press("Control+k");
    await expect(ventana.getByRole("combobox")).toBeFocused({ timeout: 500 });
  }).toPass();
  await ventana.getByRole("combobox").fill("600 000 141");
  await expect(ventana.getByRole("option", { name: /Elena Prieto Sanz/ }).first()).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await page.keyboard.press("ArrowDown");
  await expect(ventana.getByRole("option", { name: /^Despido de Elena/ })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: "Elena Prieto Sanz" })).toBeVisible();
  await expect(ventana).toBeHidden();
});

test("Intro sin esperar a los resultados también abre el primero", async ({ page }) => {
  await page.goto("/clientes");
  await page.getByRole("button", { name: "Buscar", exact: false }).click();
  await page.getByRole("combobox").fill("912/2026");
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { level: 1, name: "Despido de Elena Prieto" }),
  ).toBeVisible();
});

test("desde Inicio se busca, y sin resultados se ofrece crear el cliente", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /Lucía\./ })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Sobre la mesa" })).toBeVisible();
  await page.getByRole("combobox").fill("nadie se llama así");
  await expect(page.getByText("Nada coincide con «nadie se llama así».")).toBeVisible();
  await page.getByRole("option", { name: "Crear cliente" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Nuevo cliente" })).toBeVisible();
});

test("Inicio y el buscador caben en la ventana", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("combobox").fill("elena");
  await expect(page.getByRole("option").first()).toBeVisible();
  const sobra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(sobra).toBe(0);
});
