import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

test.use({ storageState: { cookies: [], origins: [] } });

/** Un despacho con una cuenta, solo para la prueba. */
async function conCuenta(
  page: Page,
  papel: "administracion" | "cliente",
  prueba: (despacho: string) => Promise<void>,
) {
  const despacho = crypto.randomUUID();
  const email = `${crypto.randomUUID()}@example.com`;
  const password = crypto.randomUUID();
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) throw error;
  const id = data.user.id;
  try {
    await admin
      .from("despachos")
      .insert({ id: despacho, nombre: "Prueba y Compañía", color: "vino" });
    let ficha: string | null = null;
    if (papel === "cliente") {
      const alta = await admin
        .from("clientes")
        .insert({ despacho_id: despacho, nombre: "Berta Prueba" })
        .select("id")
        .single();
      ficha = alta.data!.id;
    }
    await admin
      .from("perfiles")
      .insert({ id, nombre: "Berta Prueba", papel, despacho_id: despacho, cliente_id: ficha });
    await page.goto("/login");
    await page.getByLabel("Correo electrónico").fill(email);
    await page.getByLabel("Contraseña").fill(password);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).not.toHaveURL(/login/);
    await prueba(despacho);
  } finally {
    await admin.storage.from("logotipos").remove([despacho]);
    await admin.auth.admin.deleteUser(id);
    await admin.from("clientes").delete().eq("despacho_id", despacho);
    await admin.from("despachos").delete().eq("id", despacho);
  }
}

const guardar = async (page: Page) => {
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page.getByText("Guardado", { exact: true })).toBeVisible();
};

test("la administración cambia la imagen del despacho", async ({ page }) => {
  await conCuenta(page, "administracion", async () => {
    await page.getByRole("button", { name: "Cuenta de Berta Prueba" }).click();
    await page.getByRole("link", { name: "El despacho" }).click();
    await page.getByLabel("Logotipo del despacho").setInputFiles({
      name: "logo.png",
      mimeType: "image/png",
      buffer: PNG,
    });
    await expect(page.getByRole("button", { name: "Cambiar logotipo" })).toBeVisible();

    await page.getByLabel("Nombre del despacho").fill("");
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByText("Escribe el nombre del despacho.")).toBeVisible();
    await page.getByLabel("Nombre del despacho").fill("Cuesta Abogadas");
    await page.getByLabel("Saludo para los clientes").fill("Aquí nos tienes.");
    await page.getByText("Bosque", { exact: true }).click();
    const vista = page.getByRole("complementary", { name: "Así queda" });
    await expect(vista.getByText("Aquí nos tienes.")).toBeVisible();
    await guardar(page);
    await page.reload();
    await expect(page.getByLabel("Nombre del despacho")).toHaveValue("Cuesta Abogadas");
    await expect(page.getByRole("radio", { name: "Bosque" })).toBeChecked();
  });
});

test("cada persona elige el fondo, el orden y cuándo se destaca un plazo", async ({ page }) => {
  await conCuenta(page, "administracion", async (despacho) => {
    const cliente = await admin
      .from("clientes")
      .insert({ despacho_id: despacho, nombre: "Prueba" })
      .select("id")
      .single();
    const alta = (titulo: string, materia: string) => ({
      despacho_id: despacho,
      cliente_id: cliente.data!.id,
      titulo,
      materia,
    });
    const { data: casos, error } = await admin
      .from("expedientes")
      .insert([alta("Con plazo", "otra"), alta("Sin plazo", "laboral")])
      .select("id, titulo");
    if (error) throw error;
    const fecha = new Date(Date.now() + 5 * 86_400_000).toISOString().slice(0, 10);
    const plazo = await admin.from("plazos").insert({
      despacho_id: despacho,
      expediente_id: casos.find(({ titulo }) => titulo === "Con plazo")!.id,
      titulo: "Entregar la prueba",
      fecha,
    });
    if (plazo.error) throw plazo.error;
    try {
      const urgente = page.getByRole("region", { name: "Lo más urgente" });
      const carpetas = page.getByRole("main").locator("summary");
      await page.goto("/");
      await expect(urgente).toBeVisible();

      await page.goto("/espacio");
      await page.getByText("Grafito", { exact: true }).click();
      await page.getByText("Por plazo", { exact: true }).click();
      await page.getByText("3 días antes", { exact: true }).click();
      await guardar(page);
      await page.goto("/");
      await expect(page.getByRole("heading", { level: 2, name: "Para revisar" })).toBeVisible();
      await expect(urgente).toBeHidden();
      await expect(page.locator("[data-fondo=grafito]")).toHaveCount(1);
      await page.goto("/expedientes");
      await expect(carpetas.first()).toContainText("Con plazo");

      await page.goto("/espacio");
      await page.getByText("Por materia", { exact: true }).click();
      await guardar(page);
      await page.goto("/expedientes");
      await expect(carpetas.first()).toContainText("Sin plazo");
    } finally {
      await admin.from("plazos").delete().eq("despacho_id", despacho);
      await admin.from("actuaciones").delete().eq("despacho_id", despacho);
      await admin.from("expedientes").delete().eq("despacho_id", despacho);
    }
  });
});

test("un cliente ve el color de su despacho y pone la letra más grande", async ({ page }) => {
  await conCuenta(page, "cliente", async () => {
    await expect(
      page.getByRole("link", { name: "Prueba y Compañía, ir a mi carpeta" }),
    ).toBeVisible();
    await expect(page.locator("[data-fondo=vino]")).toHaveCount(1);
    await page.getByRole("link", { name: "A mi manera" }).click();
    await page.getByText("Muy grande", { exact: true }).click();
    await page.getByLabel("¿Cómo te llamamos?").fill("Señora Prueba");
    await page.getByText("Llamada", { exact: true }).click();
    await guardar(page);

    for (const ruta of ["/mi-carpeta/a-mi-manera", "/mi-carpeta/perfil", "/mi-carpeta"]) {
      await page.goto(ruta);
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe(
        "20.8px",
      );
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    }
    await expect(page.getByRole("heading", { name: "Hola, Señora Prueba" })).toBeVisible();
  });
});
