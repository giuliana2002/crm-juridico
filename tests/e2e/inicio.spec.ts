import { expect, test } from "@playwright/test";

const TRABAJO = {
  Clientes: "Clientes",
  Expedientes: "Expedientes",
  Documentos: "Documentos",
  Plazos: "Plazos",
  Perfil: "Mi perfil",
  Personalizar: "Mi espacio",
};
const ADMINISTRACION = { Despacho: "El despacho", Accesos: "Quién puede entrar" };

test("cada icono de Inicio abre su sección", async ({ page }) => {
  const iconos = page.getByRole("navigation", { name: "Secciones" }).getByRole("link");
  for (const [icono, titulo] of Object.entries({ ...TRABAJO, ...ADMINISTRACION })) {
    await page.goto("/");
    await expect(iconos).toHaveCount(8);
    await iconos.filter({ hasText: icono }).click();
    await expect(page.getByRole("heading", { level: 1, name: titulo })).toBeVisible();
  }
});

test("los avisos de Inicio llevan a su sitio", async ({ page }) => {
  const avisos = page.getByRole("complementary", { name: "Para revisar" });
  await page.goto("/");
  await expect(avisos.getByRole("region", { name: "Lo más urgente" })).toBeVisible();
  const aviso = avisos.getByRole("link", { name: /Presentar la prueba documental del juicio/ });
  await expect(aviso).toContainText("Mañana");
  await aviso.click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Despido de Elena Prieto" }),
  ).toBeVisible();
  await expect(page).toHaveURL(/parte=plazos/);
});

test.describe("sin ser administración", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("Inicio no enseña la gestión del despacho", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Correo electrónico").fill("abogado@example.com");
    await page.getByLabel("Contraseña", { exact: true }).fill(process.env.DEMO_PASSWORD!);
    await page.getByRole("button", { name: "Entrar" }).click();
    const iconos = page.getByRole("navigation", { name: "Secciones" }).getByRole("link");
    await expect(iconos).toHaveCount(Object.keys(TRABAJO).length);
    await expect(iconos.filter({ hasText: /Despacho|Accesos/ })).toHaveCount(0);
  });
});
