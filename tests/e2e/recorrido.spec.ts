import { createClient } from "@supabase/supabase-js";
import { expect, test, type Browser, type Page } from "@playwright/test";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);

test.use({ storageState: { cookies: [], origins: [] } });

async function entrar(page: Page, correo: string, contrasena: string) {
  await page.goto("/login");
  await page.getByLabel("Correo electrónico").fill(correo);
  await page.getByLabel("Contraseña").fill(contrasena);
  await page.getByRole("button", { name: "Entrar" }).click();
}

async function invitar(page: Page, elegir: () => Promise<unknown>) {
  await page.goto("/accesos");
  await elegir();
  await page.getByRole("button", { name: "Crear código" }).click();
  return page
    .getByRole("dialog")
    .getByText(/^(AB|CL)-/)
    .innerText();
}

/** Abre otro navegador y crea la cuenta con el código, como haría la persona invitada. */
async function registrarse(browser: Browser, codigo: string) {
  const contexto = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  const page = await contexto.newPage();
  await page.goto("/registro");
  await page.getByLabel("Código").fill(codigo);
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByLabel("Correo").fill(`${crypto.randomUUID()}@example.com`);
  await page.getByLabel("Contraseña").fill(crypto.randomUUID());
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  return page;
}

async function borrarDespacho(id: string) {
  const { data: documentos } = await admin.from("documentos").select("ruta").eq("despacho_id", id);
  if (documentos?.length) {
    await admin.storage.from("documentos").remove(documentos.map(({ ruta }) => ruta));
  }
  const { data: personas } = await admin.from("perfiles").select("id").eq("despacho_id", id);
  for (const persona of personas ?? []) await admin.auth.admin.deleteUser(persona.id);
  for (const tabla of [
    "documentos",
    "plazos",
    "actuaciones",
    "expedientes",
    "invitaciones",
    "clientes",
  ]) {
    await admin.from(tabla).delete().eq("despacho_id", id);
  }
  const { error } = await admin.from("despachos").delete().eq("id", id);
  if (error) throw error;
}

test("un despacho nuevo, de principio a fin: bufete, abogado, cliente y otro despacho", async ({
  page: bufete,
  browser,
}) => {
  test.setTimeout(150_000);
  const despacho = crypto.randomUUID();
  const correo = `${crypto.randomUUID()}@example.com`;
  const contrasena = crypto.randomUUID();
  const abiertas: Page[] = [];
  const alta = await admin.auth.admin.createUser({
    email: correo,
    password: contrasena,
    email_confirm: true,
  });
  if (alta.error) throw alta.error;

  try {
    await admin.from("despachos").insert({ id: despacho, nombre: "Recorrido y Cía" });
    await admin.from("perfiles").insert({
      id: alta.data.user.id,
      nombre: "Rosa Recorrido",
      papel: "administracion",
      despacho_id: despacho,
    });

    // Un despacho vacío explica qué hacer en cada pantalla.
    await entrar(bufete, correo, contrasena);
    await expect(bufete.getByText("No hay plazos pendientes.", { exact: true })).toBeVisible();
    for (const ruta of ["/clientes", "/expedientes", "/documentos", "/plazos"]) {
      await bufete.goto(ruta);
      await expect(bufete.getByRole("heading", { level: 1 })).toBeVisible();
    }

    // El bufete invita a un abogado, que crea su cuenta.
    const codigoAbogado = await invitar(bufete, async () => {
      await bufete.getByText("Abogado", { exact: true }).click();
      await bufete.getByLabel("Nombre y apellidos").fill("Nuria Letrada");
    });
    const abogado = await registrarse(browser, codigoAbogado);
    abiertas.push(abogado);
    await expect(abogado.getByRole("heading", { level: 1, name: /Nuria\./ })).toBeVisible();

    // El abogado abre la ficha, el expediente, sube un archivo y pone un plazo.
    await abogado.goto("/clientes/nuevo");
    await abogado.getByLabel("Nombre completo").fill("Tomás <b>Camino</b>");
    await abogado.getByLabel("Teléfono").fill("600 000 455");
    await abogado.getByRole("button", { name: "Guardar cliente" }).click();
    await expect(
      abogado.getByRole("heading", { level: 1, name: "Tomás <b>Camino</b>" }),
    ).toBeVisible();
    const ficha = new URL(abogado.url()).pathname;

    await abogado.getByRole("link", { name: "Nuevo expediente" }).click();
    await abogado.getByLabel("Asunto", { exact: true }).fill("Despido de Tomás");
    await abogado.getByLabel("Materia").selectOption("laboral");
    await abogado.getByRole("button", { name: "Guardar expediente" }).click();
    await expect(
      abogado.getByRole("heading", { level: 1, name: "Despido de Tomás" }),
    ).toBeVisible();
    const carpeta = new URL(abogado.url()).pathname;

    await abogado.goto(`${carpeta}?parte=documentos`);
    await abogado.getByLabel("Archivos", { exact: true }).setInputFiles({
      name: "Carta de despido.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4 carta"),
    });
    await abogado.getByRole("link", { name: "Carta de despido.pdf" }).click();
    await expect(
      abogado.getByRole("heading", { level: 1, name: "Carta de despido.pdf" }),
    ).toBeVisible();
    const documento = new URL(abogado.url()).pathname;
    expect((await abogado.request.get(`${documento}/archivo`)).status()).toBe(200);

    await abogado.goto(`${carpeta}?parte=plazos`);
    await abogado.getByText("Añadir plazo o tarea").click();
    await abogado.getByLabel("¿Qué hay que hacer?").fill("Papeleta de conciliación");
    const hoy = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });
    await abogado.getByLabel("Fecha").fill(hoy);
    await abogado.getByRole("button", { name: "Añadir", exact: true }).click();
    await expect(
      abogado.getByRole("listitem").filter({ hasText: "Papeleta de conciliación" }),
    ).toContainText("Hoy");

    // Lo que hace el abogado lo ve el bufete: en Inicio y en el buscador.
    await bufete.goto("/");
    await expect(bufete.getByText("Hoy hay algo que hacer.", { exact: true })).toBeVisible();
    await expect(bufete.getByRole("region", { name: "Lo más urgente" })).toContainText(
      "Papeleta de conciliación",
    );
    await bufete.getByRole("combobox").fill("despido");
    await expect(bufete.getByRole("option")).toHaveCount(2);
    await expect(bufete.getByRole("option", { name: /Carta de despido\.pdf/ })).toBeVisible();

    // El cliente entra con el código de su ficha y sigue su asunto, sin ver lo interno.
    const codigoCliente = await invitar(bufete, () =>
      bufete.getByLabel("Su ficha").selectOption({ label: "Tomás <b>Camino</b>" }),
    );
    const cliente = await registrarse(browser, codigoCliente);
    abiertas.push(cliente);
    await expect(cliente.getByRole("heading", { name: "Despido de Tomás" })).toBeVisible();
    await expect(cliente.locator('[aria-current="step"]')).toHaveText("Estudio");
    await expect(cliente.getByText("Nuria Letrada")).toBeVisible();
    await expect(cliente.getByText("Papeleta de conciliación")).toHaveCount(0);

    await abogado.goto(carpeta);
    await abogado.getByRole("button", { name: "Demanda" }).click();
    await expect(abogado.getByRole("button", { name: "Demanda" })).toHaveAttribute(
      "aria-current",
      "step",
    );
    await cliente.reload();
    await expect(cliente.locator('[aria-current="step"]')).toHaveText("Demanda");

    for (const ruta of [ficha, carpeta, documento, "/espacio", "/despacho", "/perfil"]) {
      await cliente.goto(ruta);
      await expect(cliente, ruta).toHaveURL(/\/mi-carpeta/);
    }
    expect((await cliente.request.get(`${documento}/archivo`)).status()).toBe(404);
    const encontrado = await (await cliente.request.get("/buscar?q=despido")).json();
    expect(encontrado).toEqual({ clientes: [], expedientes: [], documentos: [] });

    // Otro despacho no llega a nada, ni con la dirección exacta.
    const contexto = await browser.newContext({ storageState: { cookies: [], origins: [] } });
    const ajeno = await contexto.newPage();
    abiertas.push(ajeno);
    await entrar(ajeno, "otro@example.com", process.env.DEMO_PASSWORD!);
    await expect(ajeno.getByRole("heading", { level: 1, name: /Andrés\./ })).toBeVisible();
    for (const ruta of [
      ficha,
      `${ficha}/editar`,
      carpeta,
      `${carpeta}/editar`,
      documento,
      `${documento}/archivo`,
    ]) {
      expect((await ajeno.request.get(ruta)).status(), ruta).toBe(404);
    }

    // El plazo se cumple y desaparece de Inicio.
    await bufete.goto("/");
    await bufete
      .getByRole("button", { name: "Marcar como hecho: Papeleta de conciliación" })
      .first()
      .click();
    await expect(bufete.getByText("No hay plazos pendientes.", { exact: true })).toBeVisible();
  } finally {
    for (const pagina of abiertas) await pagina.context().close();
    await borrarDespacho(despacho);
    await admin.auth.admin.deleteUser(alta.data.user.id);
  }
});
