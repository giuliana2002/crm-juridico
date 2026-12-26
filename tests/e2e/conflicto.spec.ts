import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);
const despacho_id = "a0000000-0000-4000-8000-000000000001";

test("avisa al escribir los nombres y después en la ficha y en la carpeta", async ({ page }) => {
  const marca =
    crypto
      .randomUUID()
      .replace(/[^a-f]/g, "")
      .padEnd(4, "x") + Date.now().toString(36);
  const cliente = crypto.randomUUID();
  const contrario = `Muebles ${marca} SL`;
  const titulo = `Conflicto ${marca}`;
  // El enlace «Volver» puede llevar el mismo nombre que el del aviso.
  const aviso = page.getByRole("listitem").filter({ hasText: "coincide con la parte contraria" });
  await admin.from("clientes").insert({ id: cliente, despacho_id, nombre: `Persona ${marca}` });
  try {
    // Un asunto normal: ningún nombre coincide.
    await page.goto(`/expedientes/nuevo?cliente=${cliente}`);
    await page.getByLabel("Asunto", { exact: true }).fill(titulo);
    await page.getByLabel("Materia").selectOption("civil");
    await page.getByLabel("Parte contraria").fill(contrario);
    await expect(page.getByText(/ningún nombre coincide/)).toBeVisible();
    await page.getByRole("button", { name: "Guardar expediente" }).click();
    await expect(page.getByRole("heading", { level: 1, name: titulo })).toBeVisible();
    await expect(page.getByText("Puede haber conflicto de intereses")).toHaveCount(0);

    // Ahora llama la otra parte y quiere ser cliente.
    await page.goto("/clientes/nuevo");
    await page.getByLabel("Nombre completo").fill(`muebles ${marca}, S.L.`);
    await expect(page.getByText("Puede haber conflicto de intereses")).toBeVisible();
    await expect(aviso.getByRole("link", { name: titulo })).toHaveAttribute("target", "_blank");
    // Avisa, pero decide el abogado.
    await page.getByRole("button", { name: "Guardar cliente" }).click();
    await expect(page.getByRole("heading", { level: 1, name: /^muebles/ })).toBeVisible();
    await expect(page.getByText(/apunta la fecha en «Editar sus datos»/)).toBeVisible();

    // Y la carpeta del primero avisa de que su contrario ya es cliente.
    await aviso.getByRole("link", { name: titulo }).click();
    await expect(page.getByText(/La parte contraria coincide con un cliente/)).toBeVisible();
    const sobra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(sobra).toBe(0);
  } finally {
    await admin.from("expedientes").delete().eq("titulo", titulo);
    await admin.from("clientes").delete().ilike("nombre", `%${marca}%`);
  }
});
