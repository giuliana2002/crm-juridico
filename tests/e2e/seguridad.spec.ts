import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";
import { codigoTemporal } from "../codigo-temporal";

const jefe = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
  auth: { persistSession: false },
});
const DESPACHO_A = "a0000000-0000-4000-8000-000000000001";
const creadas: string[] = [];

async function cuenta() {
  const correo = `seguridad-${randomBytes(6).toString("hex")}@example.com`;
  const contrasena = randomBytes(12).toString("base64url");
  const { data, error } = await jefe.auth.admin.createUser({
    email: correo,
    password: contrasena,
    email_confirm: true,
  });
  if (error) throw error;
  creadas.push(data.user.id);
  await jefe.from("perfiles").insert({
    id: data.user.id,
    despacho_id: DESPACHO_A,
    nombre: "Prueba Segura",
    papel: "administracion",
  });
  return { correo, contrasena };
}

async function entrar(page: Page, correo: string, contrasena: string) {
  await page.getByLabel("Correo electrónico").fill(correo);
  await page.getByLabel("Contraseña", { exact: true }).fill(contrasena);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
}

test.use({ storageState: { cookies: [], origins: [] } });

test.afterAll(async () => {
  for (const id of creadas) {
    await jefe.from("perfiles").delete().eq("id", id);
    await jefe.auth.admin.deleteUser(id);
  }
});

test("poner el segundo paso, entrar con él y quitarlo", async ({ page }) => {
  const { correo, contrasena } = await cuenta();
  await page.goto("/login?siguiente=/perfil");
  await entrar(page, correo, contrasena);
  await page.getByRole("button", { name: "Poner el segundo paso" }).click();
  await expect(page.getByRole("img", { name: "Código para escanear con el móvil" })).toBeVisible();
  const secreto = (await page.locator("strong.break-all").textContent())!;
  await page.getByLabel("Código de seis cifras").fill("12");
  await page.getByRole("button", { name: "Confirmar" }).click();
  await expect(page.getByText("Escribe las seis cifras.")).toBeVisible();
  await page.getByLabel("Código de seis cifras").fill(codigoTemporal(secreto));
  await page.getByRole("button", { name: "Confirmar" }).click();
  await expect(page.getByText("Está puesto.")).toBeVisible();

  await page.context().clearCookies();
  await page.goto("/login?siguiente=/perfil");
  await entrar(page, correo, contrasena);
  await expect(page.getByRole("heading", { name: "Escribe el código de tu móvil" })).toBeVisible();
  // Con la contraseña sola no se pasa a ninguna otra pantalla.
  await page.goto("/clientes");
  await expect(page).toHaveURL(/\/segundo-paso/);
  await page.goto("/segundo-paso?siguiente=/perfil");
  await page.getByLabel("Código de seis cifras").fill(codigoTemporal(secreto));
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL(/\/perfil$/);
  // La pantalla anterior tiene un campo con el mismo nombre.
  await expect(page.getByText("Está puesto.")).toBeVisible();

  await page.getByLabel("Código de seis cifras").fill(codigoTemporal(secreto));
  await page.getByRole("button", { name: "Quitar el segundo paso" }).click();
  await expect(page.getByRole("button", { name: "Poner el segundo paso" })).toBeVisible();
});

test("tras ocho contraseñas malas hay que esperar", async ({ page }) => {
  // Desde otro sitio, para no gastar los intentos del resto de las pruebas.
  await page.setExtraHTTPHeaders({
    "x-forwarded-for": `203.0.113.7-${randomBytes(4).toString("hex")}`,
  });
  const { correo, contrasena } = await cuenta();
  await page.goto("/login");
  for (let i = 0; i < 8; i++) {
    const respuesta = page.waitForResponse((r) => r.request().method() === "POST");
    await entrar(page, correo, `mala-${i}`);
    await (await respuesta).finished();
    await expect(page.getByText("Correo o contraseña incorrectos.")).toBeVisible();
  }
  await entrar(page, correo, contrasena);
  await expect(page.getByText("Demasiados intentos.")).toBeVisible();
});

test("la página no ejecuta código colado ni deja leer la sesión", async ({ page, context }) => {
  const { correo, contrasena } = await cuenta();
  await page.goto("/login");
  await entrar(page, correo, contrasena);
  await expect(page).toHaveURL(/\/$/);

  const sesion = (await context.cookies()).filter(({ name }) => name.includes("auth-token"));
  expect(sesion.length).toBeGreaterThan(0);
  expect(sesion.every(({ httpOnly }) => httpOnly)).toBe(true);

  const colado = await page.evaluate(async () => {
    const caja = document.createElement("div");
    caja.innerHTML = `<img src="/no-existe.png" onerror="window.colado = true">`;
    document.body.append(caja);
    await new Promise((seguir) => setTimeout(seguir, 1000));
    const fuera = await fetch("https://example.com/").then(
      () => "sale",
      () => "no sale",
    );
    return { ejecutado: "colado" in window, fuera, cookie: document.cookie };
  });
  expect(colado.ejecutado).toBe(false);
  expect(colado.fuera).toBe("no sale");
  expect(colado.cookie).not.toContain("auth-token");
});

test("ninguna pantalla choca con la política de contenido", async ({ page }) => {
  const choques: string[] = [];
  page.on("console", (mensaje) => {
    if (/content security policy/i.test(mensaje.text())) choques.push(mensaje.text());
  });
  for (const ruta of ["/login", "/registro", "/pedir-acceso", "/no-existe"]) await page.goto(ruta);
  const { correo, contrasena } = await cuenta();
  await page.goto("/login");
  await entrar(page, correo, contrasena);
  await expect(page).toHaveURL(/\/$/);
  const { data } = await jefe
    .from("documentos")
    .select("id")
    .eq("despacho_id", DESPACHO_A)
    .eq("estado", "listo")
    .like("nombre", "%.pdf")
    .limit(1);
  const rutas = ["/clientes", "/expedientes", "/plazos", "/documentos", "/perfil", "/despacho"];
  for (const ruta of [...rutas, `/documentos/${data![0].id}`]) {
    await page.goto(ruta);
    await page.waitForLoadState("networkidle");
  }
  expect(choques).toEqual([]);
});
