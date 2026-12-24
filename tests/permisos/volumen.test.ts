import { createClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { nombresClientes } from "@/features/clientes/datos";
import { listarOpciones } from "@/features/expedientes/datos";
import type { Database } from "@/lib/supabase/tipos";

const admin = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);
const despacho = crypto.randomUUID();
const email = `${crypto.randomUUID()}@example.com`;
const password = crypto.randomUUID();
const CUANTOS = 1005;
let usuario = "";

const cuenta = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  { auth: { persistSession: false } },
);

beforeAll(async () => {
  const alta = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (alta.error) throw alta.error;
  usuario = alta.data.user.id;
  await admin.from("despachos").insert({ id: despacho, nombre: "Prueba de volumen" });
  await admin
    .from("perfiles")
    .insert({ id: usuario, nombre: "Volumen", papel: "administracion", despacho_id: despacho });
  const clientes = Array.from({ length: CUANTOS }, (_, posicion) => ({
    id: crypto.randomUUID(),
    despacho_id: despacho,
    nombre: `Cliente ${String(posicion).padStart(4, "0")}`,
  }));
  const altaClientes = await admin.from("clientes").insert(clientes);
  if (altaClientes.error) throw altaClientes.error;
  const altaExpedientes = await admin.from("expedientes").insert(
    clientes.map(({ id, nombre }) => ({
      despacho_id: despacho,
      cliente_id: id,
      titulo: `Asunto de ${nombre}`,
      materia: "civil" as const,
    })),
  );
  if (altaExpedientes.error) throw altaExpedientes.error;
  const { error } = await cuenta.auth.signInWithPassword({ email, password });
  if (error) throw error;
}, 60_000);

afterAll(async () => {
  await admin.auth.admin.deleteUser(usuario);
  for (const tabla of ["actuaciones", "expedientes", "clientes"] as const) {
    await admin.from(tabla).delete().eq("despacho_id", despacho);
  }
  await admin.from("despachos").delete().eq("id", despacho);
}, 60_000);

describe("un despacho con más de mil clientes", () => {
  it("puede elegir cualquiera de ellos al abrir un expediente", async () => {
    const nombres = Object.values(await nombresClientes(cuenta));
    expect(nombres).toHaveLength(CUANTOS);
    expect(nombres.at(-1)).toBe("Cliente 1004");
  });

  it("puede elegir cualquier expediente abierto al poner un plazo", async () => {
    const opciones = await listarOpciones(cuenta);
    expect(new Set(opciones.map(({ id }) => id)).size).toBe(CUANTOS);
  });
});
