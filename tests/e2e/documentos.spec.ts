import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);
const carpeta = "/expedientes/e0000000-0000-4000-8000-000000000002?parte=documentos";

async function borrar(marca: string) {
  const { data } = await admin.from("documentos").select("id, ruta").like("nombre", `%${marca}%`);
  if (!data?.length) return;
  await admin.storage.from("documentos").remove(data.map(({ ruta }) => ruta));
  await admin.from("documentos").delete().in("id", data.map(({ id }) => id));
}

function elegir(page: Page, name: string, buffer: Buffer) {
  return page
    .getByLabel("Archivos", { exact: true })
    .setInputFiles({ name, mimeType: "application/pdf", buffer });
}

test("se sube un archivo a un expediente, se encuentra, se ve y se descarga con su nombre", async ({
  page,
}) => {
  const marca = crypto.randomUUID().slice(0, 8);
  const nombre = `Demanda nº 1 ${marca} #final.pdf`;
  const contenido = Buffer.from(`%PDF-1.4 ${marca}`);
  try {
    await page.goto(carpeta);
    await elegir(page, nombre, contenido);
    await expect(page.getByText(`${nombre} ya está guardado.`)).toBeVisible();
    await expect(page.getByRole("link", { name: nombre })).toBeVisible();

    await page.goto("/documentos");
    await page.getByRole("searchbox").fill(`iglesias ${marca}`);
    await expect(page.getByRole("status")).toHaveText("1 documento");
    await page.getByRole("link", { name: nombre }).click();
    await expect(page.getByRole("heading", { level: 1, name: nombre })).toBeVisible();
    await expect(page.getByRole("link", { name: "Marta Iglesias Roca" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Abrir en otra pestaña" })).toBeVisible();

    const [descarga] = await Promise.all([
      page.waitForEvent("download", (d) => d.suggestedFilename().startsWith("Demanda")),
      page.getByRole("link", { name: "Descargar" }).click(),
    ]);
    expect(descarga.suggestedFilename()).toBe(nombre);
    expect((await readFile(await descarga.path())).equals(contenido)).toBe(true);
  } finally {
    await borrar(marca);
  }
});

test("un archivo de más de 50 MB se rechaza sin subirlo", async ({ page }) => {
  await page.goto(carpeta);
  await page.getByLabel("Archivos", { exact: true }).evaluate((entrada: HTMLInputElement) => {
    const datos = new DataTransfer();
    datos.items.add(new File([new Uint8Array(50 * 1024 * 1024 + 1)], "Enorme.pdf"));
    entrada.files = datos.files;
    entrada.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await expect(page.getByText("El archivo supera los 50 MB.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Reintentar" })).toHaveCount(0);
});

test("una subida cortada no aparece en la lista y se puede reintentar", async ({ page }) => {
  const marca = crypto.randomUUID().slice(0, 8);
  const nombre = `Cortado ${marca}.pdf`;
  try {
    await page.goto(carpeta);
    await page.route("**/storage/v1/object/upload/sign/**", (ruta) => ruta.abort());
    await elegir(page, nombre, Buffer.from("%PDF-1.4 cortado"));
    await expect(page.getByText("La subida se ha cortado.")).toBeVisible();
    await expect(page.getByRole("link", { name: nombre })).toHaveCount(0);

    await page.unroute("**/storage/v1/object/upload/sign/**");
    await page.getByRole("button", { name: "Reintentar" }).click();
    await expect(page.getByRole("link", { name: nombre })).toBeVisible();
  } finally {
    await borrar(marca);
  }
});

test("un archivo inexistente no se abre y las pantallas caben en la ventana", async ({ page }) => {
  const falso = "/documentos/00000000-0000-4000-8000-000000000000";
  expect((await page.goto(falso))?.status()).toBe(404);
  expect((await page.request.get(`${falso}/archivo`)).status()).toBe(404);

  for (const ruta of ["/documentos", carpeta, "/documentos/f0000000-0000-4000-8000-000000000001"]) {
    await page.goto(ruta);
    const sobra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(sobra, ruta).toBe(0);
  }
});
