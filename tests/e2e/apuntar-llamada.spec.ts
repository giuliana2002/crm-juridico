import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";
import { hoy, sumarDias } from "../../src/lib/fechas";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);
const despacho_id = "a0000000-0000-4000-8000-000000000001";

test("la llamada y la siguiente tarea se guardan juntas en la carpeta elegida", async ({
  page,
}) => {
  const cliente = crypto.randomUUID();
  const nombre = `Teléfono ${cliente.slice(0, 8)}`;
  const [uno, dos] = ["Herencia", "Alquiler"].map((asunto) => ({
    id: crypto.randomUUID(),
    despacho_id,
    cliente_id: cliente,
    titulo: `${asunto} de ${nombre}`,
    materia: "civil",
    abierto_en: "2057-01-01",
  }));
  const ids = [uno.id, dos.id];
  await admin.from("clientes").insert({ id: cliente, despacho_id, nombre });
  expect((await admin.from("expedientes").insert([uno, dos])).error).toBeNull();

  const ventana = page.getByRole("dialog", { name: "Anotar una llamada" });
  const abrir = page.getByRole("button", { name: "Anotar una llamada" });
  const guardar = ventana.getByRole("button", { name: "Guardar la llamada" });
  try {
    await page.goto(`/clientes/${cliente}`);
    await abrir.click();
    await expect(ventana.getByLabel("¿Qué habéis hablado?")).toBeFocused();
    await ventana.getByLabel("¿Qué habéis hablado?").fill("Tiene ya el contrato.");
    await ventana.getByLabel("Siguiente tarea").fill("Revisar el contrato");
    await guardar.click();
    await expect(ventana.getByText("Elige el expediente.")).toBeVisible();
    await expect(ventana.getByText("Pon una fecha correcta.")).toBeVisible();

    // Cerrar sin querer no borra lo escrito.
    await page.keyboard.press("Escape");
    await expect(ventana).toBeHidden();
    await abrir.click();
    await expect(ventana.getByLabel("¿Qué habéis hablado?")).toHaveValue("Tiene ya el contrato.");

    const sobra = await ventana.evaluate((caja) => caja.scrollWidth - caja.clientWidth);
    expect(sobra).toBe(0);
    await ventana.getByLabel("¿Por qué asunto?").selectOption({ label: dos.titulo });
    await ventana.getByLabel("Para cuándo").fill(sumarDias(hoy(), 1));
    await guardar.click();
    await expect(ventana).toBeHidden();
    await expect(page.getByText("Llamada apuntada.")).toBeVisible();
    // El resumen de la ficha ya lo cuenta, sin recargar.
    const resumen = page.getByRole("region", { name: "Resumen para la llamada" });
    await expect(resumen).toContainText("Mañana: Revisar el contrato");
    await expect(resumen).toContainText("Tiene ya el contrato.");

    // Desde la carpeta no pregunta el asunto, y la tarea se puede dejar vacía.
    await page.goto(`/expedientes/${dos.id}?parte=actividad`);
    await expect(page.getByText("Tiene ya el contrato.")).toBeVisible();
    await abrir.click();
    await expect(ventana.getByLabel("¿Por qué asunto?")).toHaveCount(0);
    await expect(ventana.getByLabel("¿Qué habéis hablado?")).toHaveValue("");
    await ventana.getByLabel("¿Qué habéis hablado?").fill("Solo quería saludar.");
    await guardar.click();
    await expect(ventana).toBeHidden();
    await expect(page.getByText("Solo quería saludar.")).toBeVisible();

    const { count } = await admin
      .from("plazos")
      .select("id", { count: "exact", head: true })
      .in("expediente_id", ids);
    expect(count).toBe(1);
  } finally {
    await admin.from("plazos").delete().in("expediente_id", ids);
    await admin.from("actuaciones").delete().in("expediente_id", ids);
    await admin.from("expedientes").delete().in("id", ids);
    await admin.from("clientes").delete().eq("id", cliente);
  }
});
