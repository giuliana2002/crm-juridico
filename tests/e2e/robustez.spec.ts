import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);
const SIN_SESION = { storageState: { cookies: [], origins: [] } };
const DESPACHO = "a0000000-0000-4000-8000-000000000001";
const CLIENTE = "c0000000-0000-4000-8000-000000000001";
const EXPEDIENTE = "e0000000-0000-4000-8000-000000000001";
const DOCUMENTO = "f0000000-0000-4000-8000-000000000001";

const PANTALLAS = {
  "sin cuenta": ["/login", "/registro", "/pedir-acceso", "/pedir-acceso?quien=abogado"],
  "demo@example.com": [
    "/",
    "/clientes",
    "/clientes/nuevo",
    `/clientes/${CLIENTE}`,
    `/clientes/${CLIENTE}/editar`,
    "/expedientes",
    "/expedientes/nuevo",
    `/expedientes/${EXPEDIENTE}`,
    `/expedientes/${EXPEDIENTE}?parte=actividad`,
    `/expedientes/${EXPEDIENTE}?parte=documentos`,
    `/expedientes/${EXPEDIENTE}?parte=plazos`,
    `/expedientes/${EXPEDIENTE}/editar`,
    "/documentos",
    `/documentos/${DOCUMENTO}`,
    "/plazos",
    "/accesos",
    "/despacho",
    "/espacio",
    "/perfil",
  ],
  "abogado@example.com": ["/", "/clientes", "/expedientes", "/plazos", "/espacio", "/perfil"],
  "cliente@example.com": ["/mi-carpeta", "/mi-carpeta/perfil", "/mi-carpeta/a-mi-manera"],
};

async function entrar(page: Page, correo: string) {
  await page.goto("/login");
  await page.getByLabel("Correo electrónico").fill(correo);
  await page.getByLabel("Contraseña").fill(process.env.DEMO_PASSWORD!);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).not.toHaveURL(/login/);
}

test.describe("todas las pantallas", () => {
  test.use(SIN_SESION);

  for (const [quien, rutas] of Object.entries(PANTALLAS)) {
    test(`se abren sin fallos y caben en la ventana: ${quien}`, async ({ page }) => {
      test.setTimeout(90_000);
      const fallos: string[] = [];
      if (quien !== "sin cuenta") await entrar(page, quien);
      page.on("pageerror", (error) => fallos.push(`${page.url()}: ${error.message}`));
      page.on("console", (aviso) => {
        if (aviso.type() === "error") fallos.push(`${page.url()}: ${aviso.text()}`);
      });
      for (const ruta of rutas) {
        const respuesta = await page.goto(ruta);
        expect(respuesta?.status(), ruta).toBe(200);
        expect(new URL(page.url()).pathname, ruta).toBe(ruta.split("?")[0]);
        await expect(page.getByRole("heading", { level: 1 }), ruta).toHaveCount(1);
        const revision = await page.evaluate(() => ({
          sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          repetidos: [...document.querySelectorAll("[id]")]
            .map(({ id }) => id)
            .filter((id, posicion, todos) => todos.indexOf(id) !== posicion),
          sinNombre: [
            ...document.querySelectorAll<HTMLInputElement>(
              "input:not([type=hidden]), select, textarea",
            ),
          ].filter((campo) => !campo.labels?.length && !campo.ariaLabel).length,
        }));
        expect(revision, ruta).toEqual({ sobra: 0, repetidos: [], sinNombre: 0 });
      }
      expect(fallos).toEqual([]);
    });
  }
});

test("cada respuesta lleva las cabeceras que protegen la sesión", async ({ request }) => {
  for (const ruta of ["/login", "/", `/clientes/${CLIENTE}`]) {
    const cabeceras = (await request.get(ruta)).headers();
    expect(cabeceras["x-content-type-options"], ruta).toBe("nosniff");
    expect(cabeceras["referrer-policy"], ruta).toBe("same-origin");
    // Otra web no puede meter la aplicación dentro de un marco para engañar con un clic.
    expect(cabeceras["content-security-policy"], ruta).toContain("frame-ancestors 'self'");
    expect(cabeceras["x-powered-by"], ruta).toBeUndefined();
  }
});

test("un PDF se ve dentro de su página", async ({ page, isMobile }) => {
  test.skip(isMobile, "En el móvil se abre aparte.");
  const { data } = await admin
    .from("documentos")
    .select("id")
    .eq("despacho_id", DESPACHO)
    .like("nombre", "%.pdf")
    .limit(1)
    .single();
  const archivo = page.waitForResponse(
    (respuesta) => respuesta.url().includes("/storage/v1/object/sign/") && respuesta.ok(),
  );
  await page.goto(`/documentos/${data!.id}`);
  expect((await archivo).headers()["content-type"]).toBe("application/pdf");
});

test("si algo falla se explica en español y se puede seguir", async ({ page }) => {
  const titulo = `Desaparece ${crypto.randomUUID().slice(0, 8)}`;
  const alta = await admin.from("plazos").insert({
    despacho_id: DESPACHO,
    expediente_id: "e0000000-0000-4000-8000-000000000004",
    titulo,
    fecha: "2099-01-01",
  });
  expect(alta.error).toBeNull();
  await page.goto("/plazos");
  const boton = page.getByRole("button", { name: `Marcar como hecho: ${titulo}` });
  await expect(boton).toBeVisible();
  // Otra persona lo borra mientras esta pantalla sigue abierta.
  await admin.from("plazos").delete().eq("titulo", titulo);
  await boton.click();
  await expect(page.getByRole("heading", { name: "Algo no ha ido bien" })).toBeVisible();
  await page.getByRole("button", { name: "Volver a probar" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Plazos" })).toBeVisible();
  await expect(boton).toHaveCount(0);
});

test("al elegir una ficha desaparece el aviso de que falta el nombre", async ({ page }) => {
  await page.goto("/accesos");
  await page.getByRole("button", { name: "Crear código" }).click();
  await expect(page.getByText("Escribe su nombre.")).toBeVisible();
  await page.getByLabel("Su ficha").selectOption({ index: 1 });
  await expect(page.getByText("Escribe su nombre.")).toHaveCount(0);
});

test.describe("si la sesión se acaba", () => {
  test.use(SIN_SESION);

  test("se vuelve a entrar en el sitio donde se estaba", async ({ page }) => {
    await entrar(page, "demo@example.com");
    await page.goto(`/expedientes/${EXPEDIENTE}?parte=plazos`);
    await page.context().clearCookies();
    await page.reload();
    await expect(page).toHaveURL(/\/login\?siguiente=/);
    await page.getByLabel("Correo electrónico").fill("demo@example.com");
    await page.getByLabel("Contraseña").fill(process.env.DEMO_PASSWORD!);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).toHaveURL(new RegExp(`/expedientes/${EXPEDIENTE}\\?parte=plazos$`));
  });

  test("al guardar sin sesión se explica y no se pierde lo escrito", async ({ page }) => {
    await entrar(page, "demo@example.com");
    await page.goto("/clientes/nuevo");
    await page.getByLabel("Nombre completo").fill("No debe guardarse");
    await page.context().clearCookies();
    await page.getByRole("button", { name: "Guardar cliente" }).click();
    await expect(page.getByText(/^Tu sesión se ha cerrado\./)).toBeVisible();
    await expect(page.getByLabel("Nombre completo")).toHaveValue("No debe guardarse");
    const { count } = await admin
      .from("clientes")
      .select("id", { count: "exact", head: true })
      .eq("nombre", "No debe guardarse");
    expect(count).toBe(0);
  });
});
