import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";
import { hoy, sumarDias } from "../../src/lib/fechas";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);
const despacho_id = "a0000000-0000-4000-8000-000000000001";

/** Un cliente con tantos asuntos abiertos como se pida, para no cruzarse con otras pruebas. */
async function preparar(asuntos: string[]) {
  const cliente = crypto.randomUUID();
  const nombre = `Llamada ${cliente.slice(0, 8)}`;
  await admin.from("clientes").insert({ id: cliente, despacho_id, nombre });
  const expedientes = asuntos.map((titulo) => ({
    id: crypto.randomUUID(),
    despacho_id,
    cliente_id: cliente,
    titulo: `${titulo} de ${nombre}`,
    materia: "civil",
    abierto_en: "2054-01-01",
  }));
  const ids = expedientes.map(({ id }) => id);
  if (ids.length > 0)
    expect((await admin.from("expedientes").insert(expedientes)).error).toBeNull();
  return {
    cliente,
    nombre,
    ids,
    async borrar() {
      await admin.from("plazos").delete().in("expediente_id", ids);
      await admin.from("actuaciones").delete().in("expediente_id", ids);
      await admin.from("expedientes").delete().in("id", ids);
      await admin.from("clientes").delete().eq("id", cliente);
    },
  };
}

test("el resumen dice cómo va, qué vence y qué papel falta, y cambia al traerlo", async ({
  page,
}) => {
  const { cliente, ids, borrar } = await preparar(["Herencia"]);
  try {
    await page.goto(`/clientes/${cliente}`);
    const resumen = page.getByRole("region", { name: "Resumen para la llamada" });
    await expect(resumen).toContainText("En fase de estudio.");
    await expect(resumen).toContainText("Nada apuntado");
    await expect(resumen).toContainText("Ninguno apuntado");

    await admin
      .from("plazos")
      .insert([
        {
          despacho_id,
          expediente_id: ids[0],
          tipo: "plazo",
          titulo: "Aceptar la herencia",
          fecha: sumarDias(hoy(), -1),
        },
      ]);
    await page.goto(`/expedientes/${ids[0]}?parte=plazos`);
    await page.getByText("Añadir plazo o tarea").click();
    await page.getByLabel("¿Qué hay que hacer?").fill("Certificado de defunción");
    await page.getByLabel("Fecha", { exact: true }).fill(sumarDias(hoy(), 3));
    await page.getByLabel("Tipo").selectOption({ label: "Papel que falta" });
    await page.getByRole("button", { name: "Añadir", exact: true }).click();
    await expect(page.getByText(/Papel que falta\./)).toBeVisible();

    await page.goto(`/clientes/${cliente}`);
    await expect(resumen).toContainText("Venció ayer: Aceptar la herencia");
    await expect(resumen).toContainText("Certificado de defunción");

    await page.goto(`/expedientes/${ids[0]}?parte=plazos`);
    await page.getByRole("button", { name: "Marcar como hecho: Certificado de defunción" }).click();
    await expect(page.getByText("No hay plazos pendientes.")).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Marcar como hecho: Certificado de defunción" }),
    ).toHaveCount(0);
    await page.goto(`/clientes/${cliente}`);
    await expect(resumen).toContainText("Ninguno apuntado");
  } finally {
    await borrar();
  }
});

test("con muchos asuntos enseña tres, y sin ninguno lo dice", async ({ page }) => {
  const varios = await preparar(["Uno", "Dos", "Tres", "Cuatro", "Cinco"]);
  const ninguno = await preparar([]);
  try {
    const resumen = page.getByRole("region", { name: "Resumen para la llamada" });
    await page.goto(`/clientes/${varios.cliente}`);
    await expect(resumen.getByRole("listitem")).toHaveCount(3);
    await expect(resumen).toContainText("Y otros 2 asuntos abiertos, más abajo.");
    await page.goto(`/clientes/${ninguno.cliente}`);
    await expect(resumen).toContainText("No tiene ningún asunto abierto.");
  } finally {
    await varios.borrar();
    await ninguno.borrar();
  }
});
