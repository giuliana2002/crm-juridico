import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);

async function borrar(titulo: string) {
  const { data } = await admin.from("expedientes").select("id").like("titulo", `${titulo}%`);
  const ids = (data ?? []).map(({ id }) => id);
  await admin.from("actuaciones").delete().in("expediente_id", ids);
  await admin.from("expedientes").delete().in("id", ids);
}

test("se abre una carpeta desde el cliente, avanza de fase, se apunta una llamada y se cierra", async ({
  page,
}) => {
  const titulo = `Prueba ${crypto.randomUUID().slice(0, 8)}`;
  try {
    // Talleres Quimera: así no se cruza con las búsquedas de Elena de otras pruebas.
    await page.goto("/clientes/c0000000-0000-4000-8000-000000000004");
    await page.getByRole("link", { name: "Nuevo expediente" }).click();
    await expect(page.getByRole("combobox", { name: "Cliente" })).toHaveValue(
      "c0000000-0000-4000-8000-000000000004",
    );
    await page.getByLabel("Asunto", { exact: true }).fill(titulo);
    await page.getByRole("button", { name: "Guardar expediente" }).click();
    await expect(page.getByText("Elige la materia.")).toBeVisible();
    await expect(page.getByLabel("Asunto", { exact: true })).toHaveValue(titulo);

    await page.getByLabel("Materia").selectOption("civil");
    await page.getByRole("button", { name: "Guardar expediente" }).dblclick();
    await expect(page.getByRole("heading", { level: 1, name: titulo })).toBeVisible();
    await expect(page.getByText(/^Civil \d{4}\/\d{4}$/)).toBeVisible();
    const { count } = await admin
      .from("expedientes")
      .select("id", { count: "exact", head: true })
      .eq("titulo", titulo);
    expect(count).toBe(1);

    await page.getByRole("button", { name: "Demanda" }).click();
    await expect(page.getByRole("button", { name: "Demanda" })).toHaveAttribute("aria-current", "step");

    await page.getByRole("link", { name: /^Actividad/ }).click();
    await expect(page.getByText("Pasa a Demanda")).toBeVisible();
    await page.getByLabel("¿Qué acaba de pasar?").fill("Pregunta cuándo hay respuesta");
    await page.getByRole("button", { name: "Apuntar" }).click();
    await expect(page.getByRole("listitem").filter({ hasText: "Pregunta cuándo" })).toContainText(
      "llamada, Lucía Robledo",
    );
    await expect(page.getByLabel("¿Qué acaba de pasar?")).toHaveValue("");

    await page.getByRole("link", { name: "Resumen", exact: true }).click();
    await expect(page.getByText("Pregunta cuándo hay respuesta")).toBeVisible();

    await page.getByRole("link", { name: "Editar", exact: true }).click();
    await page.getByLabel("Estado").selectOption("cerrado");
    await page.getByRole("button", { name: "Guardar expediente" }).click();
    await expect(page.getByText("Cerrado. Se abrió el")).toBeVisible();

    await page.goto("/expedientes");
    await expect(page.getByText("Despido de Elena Prieto")).toBeVisible();
    await expect(page.locator("summary", { hasText: titulo })).toHaveCount(0);
    await page.getByRole("link", { name: "Cerrados" }).click();
    await expect(page.locator("summary", { hasText: titulo })).toBeVisible();
  } finally {
    await borrar(titulo);
  }
});

test("en la mesa solo hay una carpeta abierta, y lleva a su expediente", async ({ page }) => {
  await page.goto("/expedientes");
  const carpeta = page.getByRole("listitem").filter({ hasText: "Divorcio de Marta Iglesias" });
  await carpeta.locator("summary").click();
  await expect(carpeta.getByText("Presentada la demanda de divorcio.")).toBeVisible();
  await expect(page.locator("details[open]")).toHaveCount(1);
  await carpeta.getByRole("link", { name: /Abrir carpeta/ }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Divorcio de Marta Iglesias" }),
  ).toBeVisible();
});

test("las pantallas de expedientes caben en la ventana", async ({ page }) => {
  const elena = "/expedientes/e0000000-0000-4000-8000-000000000001";
  for (const ruta of ["/expedientes", "/expedientes/nuevo", elena, `${elena}?parte=actividad`, `${elena}?parte=plazos`, "/plazos", "/", `${elena}/editar`]) {
    await page.goto(ruta);
    const sobra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(sobra, ruta).toBe(0);
  }
});

test("un expediente que no existe da la página de error", async ({ page }) => {
  const respuesta = await page.goto("/expedientes/00000000-0000-4000-8000-000000000000");
  expect(respuesta?.status()).toBe(404);
});
