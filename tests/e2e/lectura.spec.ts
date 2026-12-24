import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);
const ejemplo = (numero: number) =>
  `/documentos/f0000000-0000-4000-8000-${String(numero).padStart(12, "0")}`;

/** Copia un documento de ejemplo en un expediente propio, para no cruzarse con otras pruebas. */
async function preparar(contenido?: string) {
  const marca = `Lectura ${crypto.randomUUID().slice(0, 8)}`;
  const despacho_id = "a0000000-0000-4000-8000-000000000001";
  const cliente_id = "c0000000-0000-4000-8000-000000000007";
  const expediente = crypto.randomUUID();
  const documento = crypto.randomUUID();
  const ruta = `${despacho_id}/${documento}`;
  const almacen = admin.storage.from("documentos");
  const original = await almacen.download(`${despacho_id}/f0000000-0000-4000-8000-000000000026`);
  const archivo = contenido ? Buffer.from(contenido) : Buffer.from(await original.data!.arrayBuffer());
  await almacen.upload(ruta, archivo, { contentType: "application/pdf" });
  await admin.from("expedientes").insert({
    id: expediente, despacho_id, cliente_id, titulo: marca, materia: "laboral", abierto_en: "2053-01-01",
  });
  const { error } = await admin.from("documentos").insert({
    id: documento, despacho_id, cliente_id, expediente_id: expediente,
    nombre: `${marca}.pdf`, tamano: archivo.length, estado: "listo",
  });
  expect(error).toBeNull();
  return {
    expediente,
    url: `/documentos/${documento}`,
    async borrar() {
      await almacen.remove([ruta]);
      await admin.from("documentos").delete().eq("id", documento);
      await admin.from("plazos").delete().eq("expediente_id", expediente);
      await admin.from("actuaciones").delete().eq("expediente_id", expediente);
      await admin.from("expedientes").delete().eq("id", expediente);
    },
  };
}

test("se lee una citación y el juicio solo se guarda al confirmarlo", async ({ page }) => {
  const { url, expediente, borrar } = await preparar();
  const plazos = () => admin.from("plazos").select("tipo, titulo, fecha, hora").eq("expediente_id", expediente);
  try {
    await page.goto(url);
    await page.getByRole("link", { name: "Leer con IA (simulado)" }).click();
    const lectura = page.getByRole("region", { name: "Lectura del documento" });
    await expect(lectura.getByText(/^Simulada:/)).toBeVisible();
    await expect(lectura.getByText("Almacenes Fantasía SA", { exact: true })).toBeVisible();
    await expect(lectura.getByText(/Lo dice aquí: «al acto del juicio, el 18 de febrero/)).toBeVisible();

    await lectura.getByRole("link", { name: "Revisar y apuntar: Juicio, sala 2" }).click();
    await expect(lectura.getByLabel("Fecha", { exact: true })).toHaveValue("2027-02-18");
    await expect(lectura.getByLabel("Hora, si la hay")).toHaveValue("12:00");
    expect((await plazos()).data).toEqual([]);

    await lectura.getByLabel("¿Qué hay que hacer?").fill("Juicio de Ana Belén");
    await lectura.getByRole("button", { name: "Añadir" }).click();
    await expect(lectura.getByText("Ya está en Plazos")).toBeVisible();
    expect((await plazos()).data).toEqual([
      { tipo: "vista", titulo: "Juicio de Ana Belén", fecha: "2027-02-18", hora: "12:00:00" },
    ]);

    // Sin fecha en el documento, la tiene que poner el abogado.
    await lectura.getByRole("link", { name: /Revisar y apuntar: Preparar las pruebas/ }).click();
    await expect(lectura.getByLabel("Fecha", { exact: true })).toHaveValue("");
    await lectura.getByRole("button", { name: "Añadir" }).click();
    await expect(lectura.getByLabel("Fecha", { exact: true })).toHaveAttribute("aria-invalid", "true");
    expect((await plazos()).data).toHaveLength(1);

    await lectura.getByRole("button", { name: "Guardar el resumen" }).click();
    await expect(lectura.getByText("Resumen guardado en la actividad")).toBeVisible();
    await page.goto(`/expedientes/${expediente}?parte=actividad`);
    await expect(page.getByText(/^Resumen de «Lectura .*cita a las dos partes a juicio/)).toBeVisible();
  } finally {
    await borrar();
  }
});

test("de un documento que no es de ejemplo no se inventa nada", async ({ page }) => {
  const { url, borrar } = await preparar("%PDF-1.4 un documento cualquiera");
  try {
    await page.goto(url);
    await page.getByRole("link", { name: "Leer con IA (simulado)" }).click();
    await expect(page.getByText(/no es uno de los de ejemplo, así que no se ha leído/)).toBeVisible();
    await expect(page.getByRole("heading", { name: "Fechas" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Guardar el resumen/ })).toHaveCount(0);
  } finally {
    await borrar();
  }
});

test("un juicio que ya estaba apuntado no se propone otra vez, y todo cabe", async ({ page }) => {
  await page.goto(`${ejemplo(4)}?leer=si`);
  await expect(page.getByText("Ya está en Plazos")).toBeVisible();
  // Un correo sin expediente: se lee, pero no hay dónde apuntarlo.
  await page.goto(`${ejemplo(7)}?leer=si`);
  await expect(page.getByText(/tiene que estar en un expediente/)).toBeVisible();
  await expect(page.getByRole("link", { name: /Revisar y apuntar/ })).toHaveCount(0);

  for (const ruta of [`${ejemplo(26)}?leer=si`, `${ejemplo(1)}?leer=si&apuntar=Reclamar contra el despido`]) {
    await page.goto(ruta);
    const sobra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(sobra, ruta).toBe(0);
  }
});
