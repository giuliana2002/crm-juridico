import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);
const SIN_SESION = { storageState: { cookies: [], origins: [] } };

async function borrar(nombre: string) {
  await admin.from("invitaciones").delete().eq("nombre", nombre);
  await admin.from("solicitudes").delete().eq("nombre", nombre);
  const { data } = await admin.from("perfiles").select("id").eq("nombre", nombre);
  for (const { id } of data ?? []) await admin.auth.admin.deleteUser(id);
  await admin.from("clientes").delete().eq("nombre", nombre);
}

async function entrar(page: Page, correo: string) {
  await page.goto("/login");
  await page.getByLabel("Correo electrónico").fill(correo);
  await page.getByLabel("Contraseña").fill(process.env.DEMO_PASSWORD!);
  await page.getByRole("button", { name: "Entrar" }).click();
}

test("alguien pide ayuda, el despacho acepta y con el código crea su cuenta", async ({
  page,
  browser,
}) => {
  const nombre = `Prueba Ayuda ${crypto.randomUUID().slice(0, 8)}`;
  const contexto = await browser.newContext(SIN_SESION);
  const persona = await contexto.newPage();
  try {
    await persona.goto("/login");
    await persona.getByRole("link", { name: "Necesito un abogado" }).click();
    await persona.getByRole("button", { name: "Pedir que me llamen" }).click();
    await expect(persona.getByText("Escribe un teléfono completo.")).toBeVisible();
    await expect(persona.getByLabel("Nombre y apellidos")).toBeFocused();

    await persona.getByLabel("Nombre y apellidos").fill(nombre);
    await persona.getByLabel("¿Qué ha pasado?").fill("Me han despedido.");
    await persona.getByLabel("Teléfono").fill("600 000 277");
    await persona.getByText("Por la tarde").click();
    await persona.getByText("Acepto que el despacho").click();
    await persona.getByRole("button", { name: "Pedir que me llamen" }).click();
    await expect(persona.getByText("Ya la tenemos.")).toBeVisible();

    await page.goto("/");
    await page.getByRole("link", { name: /esperan? tu respuesta/ }).click();
    const fila = page.getByRole("listitem").filter({ hasText: nombre });
    await expect(fila.getByText("Prefiere que le llames por la tarde.")).toBeVisible();
    await expect(fila.getByRole("link", { name: "Llamar al 600 000 277" })).toHaveAttribute(
      "href",
      "tel:600000277",
    );
    await fila.getByRole("button", { name: `Aceptar: ${nombre}` }).click();
    const ventana = page.getByRole("dialog", { name: `Dale este código a ${nombre}` });
    const codigo = await ventana.getByText(/^CL-/).innerText();
    await ventana.getByRole("button", { name: "Cerrar" }).click();
    await expect(page.getByRole("button", { name: `Anular: ${nombre}` })).toBeVisible();

    await persona.goto("/registro");
    await persona.getByLabel("Código").fill("CL-0000-0000");
    await persona.getByRole("button", { name: "Continuar" }).click();
    await expect(persona.getByText(/Ese código no vale/)).toBeVisible();
    await persona.getByLabel("Código").fill(codigo.toLowerCase());
    await persona.getByRole("button", { name: "Continuar" }).click();
    await expect(persona.getByLabel("Nombre y apellidos")).toHaveValue(nombre);
    await persona.getByLabel("Correo").fill(`${crypto.randomUUID()}@example.com`);
    await persona.getByLabel("Contraseña").fill("corta");
    await persona.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(persona.getByText("Pon doce caracteres o más.")).toBeVisible();
    await persona.getByLabel("Contraseña").fill(crypto.randomUUID());
    await persona.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(persona.getByRole("heading", { level: 1, name: "Hola, Prueba" })).toBeVisible();
    await expect(persona).toHaveURL(/\/mi-carpeta$/);

    await page.reload();
    await page.getByRole("button", { name: `Quitar acceso: ${nombre}` }).click();
    await expect(page.getByRole("button", { name: `Devolver acceso: ${nombre}` })).toBeVisible();
    await persona.reload();
    await expect(persona).toHaveURL(/\/login/);
  } finally {
    await contexto.close();
    await borrar(nombre);
  }
});

test("se rechaza una solicitud y se puede deshacer", async ({ page }) => {
  const nombre = `Prueba Rechazo ${crypto.randomUUID().slice(0, 8)}`;
  try {
    const { data } = await admin
      .from("despachos")
      .select("id")
      .eq("recibe_solicitudes", true)
      .single();
    const alta = await admin.from("solicitudes").insert({
      despacho_id: data!.id,
      papel: "abogado",
      nombre,
      correo: "prueba@ejemplo.test",
      colegiacion: "000099",
    });
    expect(alta.error).toBeNull();
    await page.goto("/accesos");
    await page.getByRole("button", { name: `Rechazar: ${nombre}` }).click();
    await page.getByText("Rechazadas", { exact: true }).click();
    await page.getByRole("button", { name: `Deshacer: ${nombre}` }).click();
    await expect(page.getByRole("button", { name: `Aceptar: ${nombre}` })).toBeVisible();
  } finally {
    await borrar(nombre);
  }
});

test("se invita a un abogado con un código", async ({ page }) => {
  const nombre = `Prueba Abogado ${crypto.randomUUID().slice(0, 8)}`;
  try {
    await page.goto("/accesos");
    await page.getByText("Abogado", { exact: true }).click();
    await page.getByRole("button", { name: "Crear código" }).click();
    await expect(page.getByText("Escribe su nombre.")).toBeVisible();
    await page.getByLabel("Nombre y apellidos").fill(nombre);
    await page.getByRole("button", { name: "Crear código" }).click();
    await expect(page.getByRole("dialog").getByText(/^AB-/)).toBeVisible();
    await page.getByRole("dialog").getByRole("button", { name: "Cerrar" }).click();
    await page.getByRole("button", { name: `Anular: ${nombre}` }).click();
    await expect(page.getByText("Abogacía, código anulado").first()).toBeVisible();
  } finally {
    await borrar(nombre);
  }
});

test.describe("según quién entra", () => {
  test.use(SIN_SESION);

  test("un cliente solo llega a su carpeta", async ({ page }) => {
    await entrar(page, "cliente@example.com");
    await expect(page.getByRole("heading", { name: "Despido de Elena Prieto" })).toBeVisible();
    for (const ruta of ["/", "/clientes", "/expedientes", "/documentos", "/plazos", "/accesos"]) {
      await page.goto(ruta);
      await expect(page).toHaveURL(/\/mi-carpeta$/);
    }
  });

  test("un abogado trabaja en el despacho, pero no decide quién entra", async ({ page }) => {
    await entrar(page, "abogado@example.com");
    await expect(page.getByRole("heading", { level: 1, name: /Daniel\./ })).toBeVisible();
    await page.getByRole("button", { name: "Cuenta de Daniel Ortiz Lara" }).click();
    await expect(page.getByRole("button", { name: "Cerrar sesión" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Quién puede entrar/ })).toHaveCount(0);
    await page.goto("/accesos");
    await expect(page).toHaveURL(/\/$/);
  });
});
