import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);

test("cuando llama un cliente, se encuentra por su teléfono y se abre su ficha", async ({ page }) => {
  await page.goto("/clientes");
  await page.getByRole("searchbox").fill("600000141");
  await expect(page.getByRole("status")).toHaveText("1 cliente");
  await page.getByRole("link", { name: /Elena Prieto Sanz/ }).click();

  await expect(page.getByRole("heading", { level: 1, name: "Elena Prieto Sanz" })).toBeVisible();
  await expect(page.getByText("Mejor por la tarde")).toBeVisible();
  await expect(page.getByRole("link", { name: "Llamar al 600 000 141" })).toHaveAttribute(
    "href",
    "tel:600000141",
  );
});

test("se crea un cliente, se corrige el NIF y se edita", async ({ page }) => {
  const nombre = `Prueba Ñandú ${crypto.randomUUID().slice(0, 8)}`;
  try {
    await page.goto("/clientes");
    await page.getByRole("link", { name: "Nuevo cliente" }).click();
    await page.getByLabel("Nombre completo").fill(nombre);
    await page.getByText("Empresa", { exact: true }).click();
    await page.getByLabel("Estado").selectOption("potencial");
    await page.getByLabel("NIF, NIE o CIF").fill("12345678A");
    await page.getByRole("button", { name: "Guardar cliente" }).click();

    await expect(page.getByText("El NIF no es correcto. Revisa la letra.")).toBeVisible();
    await expect(page.getByLabel("NIF, NIE o CIF")).toBeFocused();
    await expect(page.getByLabel("Nombre completo")).toHaveValue(nombre);
    await expect(page.getByLabel("Empresa")).toBeChecked();
    await expect(page.getByLabel("Estado")).toHaveValue("potencial");

    await page.getByLabel("NIF, NIE o CIF").fill("");
    await page.getByRole("button", { name: "Guardar cliente" }).click();
    await expect(page.getByRole("heading", { level: 1, name: nombre })).toBeVisible();
    await expect(page.getByText("Cliente potencial desde")).toBeVisible();

    await page.getByRole("link", { name: "Editar sus datos" }).click();
    await page.getByLabel("Teléfono").fill("600 111 222");
    await page.getByRole("button", { name: "Guardar cliente" }).click();
    await expect(page.getByRole("link", { name: "Llamar al 600 111 222" })).toBeVisible();
  } finally {
    await admin.from("clientes").delete().eq("nombre", nombre);
  }
});

for (const texto of ["nunez pena", "00000016-q", "600 000 163"]) {
  test(`se encuentra a Óscar Núñez Peña buscando «${texto}»`, async ({ page }) => {
    await page.goto("/clientes");
    await page.getByRole("searchbox").fill(texto);
    await expect(page.getByRole("status")).toHaveText("1 cliente");
    await expect(page.getByRole("link", { name: /Óscar Núñez Peña/ })).toBeVisible();
  });
}

test("una doble pulsación crea una sola ficha, y un NIF repetido se avisa", async ({ page }) => {
  const nombre = `Doble ${crypto.randomUUID().slice(0, 8)}`;
  try {
    await page.goto("/clientes/nuevo");
    await page.getByLabel("Nombre completo").fill(nombre);
    await page.getByLabel("NIF, NIE o CIF").fill("00000014-z");
    await page.getByRole("button", { name: "Guardar cliente" }).click();
    await expect(page.getByText("Ya existe un cliente con este NIF.")).toBeVisible();

    await page.getByLabel("NIF, NIE o CIF").fill("");
    await page.getByRole("button", { name: "Guardar cliente" }).dblclick();
    await expect(page.getByRole("heading", { level: 1, name: nombre })).toBeVisible();
    const { count } = await admin
      .from("clientes")
      .select("id", { count: "exact", head: true })
      .eq("nombre", nombre);
    expect(count).toBe(1);
  } finally {
    await admin.from("clientes").delete().eq("nombre", nombre);
  }
});

test("sin resultados se dice qué probar, y un cliente que no existe da 404", async ({ page }) => {
  await page.goto("/clientes?q=zzzz");
  await expect(page.getByText("Nadie coincide con «zzzz».")).toBeVisible();
  expect((await page.goto("/clientes/no-existe"))?.status()).toBe(404);
});
