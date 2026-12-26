import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);
// El de Óscar Núñez.
const expediente = "/expedientes/e0000000-0000-4000-8000-000000000004";

test("se crea un plazo, sale en Inicio y en su carpeta, se cambia, se completa y se deshace", async ({
  page,
}) => {
  const titulo = `Plazo ${crypto.randomUUID().slice(0, 8)}`;
  const enDosDias = new Date(Date.now() + 2 * 86_400_000).toLocaleDateString("sv-SE", {
    timeZone: "Europe/Madrid",
  });
  try {
    await page.goto(`${expediente}?parte=plazos`);
    await page.getByText("Añadir plazo o tarea").click();
    await page.getByLabel("¿Qué hay que hacer?").fill(titulo);
    await page.getByRole("button", { name: "Añadir", exact: true }).click();
    await expect(page.getByText("Pon una fecha correcta.")).toBeVisible();
    await expect(page.getByLabel("¿Qué hay que hacer?")).toHaveValue(titulo);
    await page.getByLabel("Fecha").fill(enDosDias);
    await page.getByLabel("Hora, si la hay").fill("09:30");
    await page.getByRole("button", { name: "Añadir", exact: true }).click();

    const fila = page.getByRole("listitem").filter({ hasText: titulo });
    await expect(fila).toContainText("En 2 días");
    await expect(page.getByLabel("¿Qué hay que hacer?")).toHaveValue("");

    await page.goto("/plazos");
    const dias = page.getByRole("region", { name: "Los próximos diez días" });
    await dias.getByRole("button").nth(2).click();
    await expect(dias.getByRole("listitem").filter({ hasText: titulo })).toContainText("09:30");

    await page.goto("/plazos");
    await fila.getByRole("link", { name: `Editar: ${titulo}` }).click();
    await expect(page.getByLabel("¿Qué hay que hacer?")).toHaveValue(titulo);
    await expect(page.getByLabel("Hora, si la hay")).toHaveValue("09:30");
    await page.getByLabel("¿Qué hay que hacer?").fill(`${titulo} cambiado`);
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(fila).toContainText(`${titulo} cambiado`);
    await expect(page.getByText("Añadir plazo o tarea")).toBeVisible();

    await fila.getByRole("button", { name: /^Marcar como hecho/ }).click();
    await expect(page.getByRole("button", { name: new RegExp(`^Marcar.*${titulo}`) })).toHaveCount(0);
    await page.getByText("Últimos hechos").click();
    await page.getByRole("button", { name: `Deshacer: ${titulo} cambiado` }).click();
    await expect(
      page.getByRole("button", { name: `Marcar como hecho: ${titulo} cambiado` }),
    ).toBeVisible();
  } finally {
    await admin.from("plazos").delete().like("titulo", `${titulo}%`);
  }
});

test("la lista avisa de lo vencido y deja añadir eligiendo el expediente", async ({ page }) => {
  await page.goto("/plazos");
  await expect(page.getByRole("region", { name: "Vencidos" })).toContainText("Presentar el monitorio");
  await page.getByText("Añadir plazo o tarea").click();
  await page.getByLabel("¿Qué hay que hacer?").fill("Sin expediente");
  await page.getByLabel("Fecha").fill("2027-01-15");
  await page.getByRole("button", { name: "Añadir", exact: true }).click();
  await expect(page.getByText("Elige el expediente.")).toBeVisible();
});
