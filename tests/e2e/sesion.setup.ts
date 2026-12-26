import { expect, test } from "@playwright/test";

test("entrar con el usuario de prueba", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Correo electrónico").fill("demo@example.com");
  await page.getByLabel("Contraseña").fill(process.env.DEMO_PASSWORD!);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("heading", { level: 1, name: /Lucía\./ })).toBeVisible();
  await page.context().storageState({ path: "playwright/.auth/demo.json" });
});
