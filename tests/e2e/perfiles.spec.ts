import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);
const DESPACHO = "a0000000-0000-4000-8000-000000000001";
// Un punto de color, suficiente para comprobar que se reduce y se guarda.
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

test.use({ storageState: { cookies: [], origins: [] } });

async function conCuenta(
  page: Page,
  papel: "abogado" | "cliente",
  prueba: (cuenta: { id: string; nombre: string; ficha: string | null }) => Promise<void>,
) {
  const nombre = `Prueba Perfil ${crypto.randomUUID().slice(0, 8)}`;
  const email = `${crypto.randomUUID()}@example.com`;
  const password = crypto.randomUUID();
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) throw error;
  const id = data.user.id;
  let ficha: string | null = null;
  try {
    if (papel === "cliente") {
      const alta = await admin
        .from("clientes")
        .insert({ despacho_id: DESPACHO, nombre })
        .select("id")
        .single();
      ficha = alta.data!.id;
    }
    await admin
      .from("perfiles")
      .insert({ id, nombre, papel, despacho_id: DESPACHO, cliente_id: ficha });
    await page.goto("/login");
    await page.getByLabel("Correo electrónico").fill(email);
    await page.getByLabel("Contraseña").fill(password);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).not.toHaveURL(/login/);
    await prueba({ id, nombre, ficha });
  } finally {
    await admin.storage.from("fotos").remove([id]);
    await admin.auth.admin.deleteUser(id);
    if (ficha) await admin.from("clientes").delete().eq("id", ficha);
  }
}

test("un abogado pone su foto y se va de vacaciones", async ({ page }) => {
  await conCuenta(page, "abogado", async ({ id, nombre }) => {
    await page.getByRole("button", { name: `Cuenta de ${nombre}` }).click();
    await page.getByRole("link", { name: /Mi perfil/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Mi perfil" })).toBeVisible();

    await page.getByLabel("Foto de perfil").setInputFiles({
      name: "yo.png",
      mimeType: "image/png",
      buffer: PNG,
    });
    await expect(page.getByRole("button", { name: "Cambiar foto" })).toBeVisible();
    const foto = await page.request.get(`/fotos/${id}`);
    expect(foto.headers()["content-type"]).toBe("image/jpeg");

    await page.getByLabel("Especialidad").fill("Herencias");
    await page.getByText("De vacaciones", { exact: true }).click();
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByText("Pon qué día vuelves.")).toBeVisible();
    await page.getByLabel("Vuelvo el").fill("2099-01-11");
    await page.getByLabel("Mientras, atiende").selectOption({ label: "Daniel Ortiz Lara" });
    const vista = page.getByRole("complementary", { name: "Así te ve un cliente" });
    await expect(
      vista.getByText("Vuelve el 11/01/2099. Mientras, te atiende Daniel Ortiz Lara."),
    ).toBeVisible();
    await expect(vista.getByText("Herencias")).toBeVisible();
    await expect(vista.getByRole("link", { name: "Llamar a Daniel Ortiz Lara" })).toBeVisible();
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByText("Guardado", { exact: true })).toBeVisible();

    await page.reload();
    await expect(page.getByLabel("Vuelvo el")).toHaveValue("2099-01-11");
    await expect(page.getByLabel("Mientras, atiende")).not.toHaveValue("");
    await page.getByRole("button", { name: "Quitar" }).click();
    await expect(page.getByRole("button", { name: "Subir foto" })).toBeVisible();
  });
});

test("un cliente completa sus datos y el despacho los ve en su ficha", async ({
  page,
  browser,
}) => {
  await conCuenta(page, "cliente", async ({ nombre, ficha }) => {
    await expect(page.getByRole("heading", { name: "Quién te atiende" })).toBeVisible();
    await page.getByRole("link", { name: "Mi perfil" }).click();
    await page.getByLabel("DNI o NIE").fill("00000014A");
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByText("Revisa el número y la letra.")).toBeVisible();

    await page.getByLabel("DNI o NIE").fill("");
    await page.getByLabel("Fecha de nacimiento").fill("1988-05-04");
    await page.getByLabel("Otra persona a la que podamos llamar").fill("Su hermana, 600 000 288");
    await page.getByText("Por la mañana", { exact: true }).click();
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByText("Guardado", { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByLabel("Fecha de nacimiento")).toHaveValue("1988-05-04");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );

    const despacho = await browser.newContext({ storageState: "playwright/.auth/demo.json" });
    try {
      const otra = await despacho.newPage();
      await otra.goto(`/clientes/${ficha}`);
      await expect(otra.getByRole("heading", { level: 1, name: nombre })).toBeVisible();
      await expect(otra.getByText("Su hermana, 600 000 288")).toBeVisible();
      await expect(otra.getByText("Por la mañana")).toBeVisible();
    } finally {
      await despacho.close();
    }
  });
});
