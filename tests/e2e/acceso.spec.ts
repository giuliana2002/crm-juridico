import { expect, test, type Page } from "@playwright/test";

// Cada prueba empieza sin sesión.
test.use({ storageState: { cookies: [], origins: [] } });

async function entrar(page: Page, contrasena: string) {
  await page.getByLabel("Correo electrónico").fill("demo@example.com");
  await page.getByLabel("Contraseña").fill(contrasena);
  await page.getByRole("button", { name: "Entrar" }).click();
}

test("con datos incorrectos no se entra y se conserva el correo", async ({ page }) => {
  await page.goto("/login");
  await entrar(page, "no-es-esta-clave");
  await expect(page.getByText("Correo o contraseña incorrectos.")).toBeVisible();
  await expect(page.getByLabel("Correo electrónico")).toHaveValue("demo@example.com");
});

test("se entra en la página pedida, y al salir vuelve a estar protegida", async ({
  page,
  isMobile,
}) => {
  await page.goto("/clientes");
  await expect(page).toHaveURL(/\/login\?siguiente=%2Fclientes$/);

  await entrar(page, process.env.DEMO_PASSWORD!);
  await expect(page).toHaveURL(/\/clientes$/);

  if (isMobile) await page.getByRole("button", { name: "Abrir menú" }).click();
  await expect(page.getByText("Robledo y Asociados").locator("visible=true")).toBeVisible();
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page.getByRole("heading", { name: "Entra en tu despacho" })).toBeVisible();

  await page.goto("/clientes");
  await expect(page).toHaveURL(/\/login/);
});

test("con la sesión iniciada, /login lleva a Inicio", async ({ page }) => {
  await page.goto("/login");
  await entrar(page, process.env.DEMO_PASSWORD!);
  await expect(page.getByRole("heading", { level: 1, name: "Inicio" })).toBeVisible();
  await page.goto("/login");
  await expect(page.getByRole("heading", { level: 1, name: "Inicio" })).toBeVisible();
});
