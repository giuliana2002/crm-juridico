import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";

test.use({ storageState: { cookies: [], origins: [] } });

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);

async function rellenar(page: Page, correo: string, despacho: string) {
  await page.getByLabel("Tu nombre").fill("Nora Vidal");
  await page.getByLabel("Nombre del despacho").fill(despacho);
  await page.getByLabel("Correo electrónico").fill(correo);
  await page.getByLabel("Contraseña").fill("una-clave-larga-123");
  await page.getByRole("button", { name: "Crear cuenta" }).click();
}

test("un abogado se registra y entra en su despacho nuevo", async ({ page, isMobile }) => {
  const marca = crypto.randomUUID().slice(0, 8);
  const correo = `registro-${marca}@example.com`;
  const despacho = `Vidal ${marca}`;

  try {
    await page.goto("/login");
    await page.getByRole("link", { name: "Registra tu despacho" }).click();
    await rellenar(page, correo, despacho);
    await expect(page.getByRole("heading", { level: 1, name: "Inicio" })).toBeVisible();
    if (isMobile) await page.getByRole("button", { name: "Abrir menú" }).click();
    await expect(page.getByText(despacho).locator("visible=true")).toBeVisible();
  } finally {
    const { data } = await admin.auth.admin.listUsers({ perPage: 1000 });
    const usuario = data.users.find(({ email }) => email === correo);
    if (usuario) await admin.auth.admin.deleteUser(usuario.id);
    await admin.from("despachos").delete().eq("nombre", despacho);
  }
});

test("un correo ya registrado se avisa sin borrar lo escrito", async ({ page }) => {
  await page.goto("/registro");
  await rellenar(page, "demo@example.com", "Otro despacho");
  await expect(page.getByText("Ya hay una cuenta con este correo.")).toBeVisible();
  await expect(page.getByLabel("Nombre del despacho")).toHaveValue("Otro despacho");
});
