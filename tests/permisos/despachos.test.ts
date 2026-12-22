import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { beforeAll, describe, expect, it } from "vitest";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const clave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
const DESPACHO_A = "a0000000-0000-4000-8000-000000000001";
const DESPACHO_B = "b0000000-0000-4000-8000-000000000001";

const nuevoCliente = () => createClient(url, clave, { auth: { persistSession: false } });

async function entrar(email: string): Promise<SupabaseClient> {
  const cliente = nuevoCliente();
  const { error } = await cliente.auth.signInWithPassword({
    email,
    password: process.env.DEMO_PASSWORD!,
  });
  if (error) throw error;
  return cliente;
}

describe("permisos entre despachos", () => {
  let a: SupabaseClient;
  beforeAll(async () => {
    a = await entrar("demo@example.com");
  });

  it("cada usuario ve solo su despacho y a su gente", async () => {
    const despachos = await a.from("despachos").select("id");
    expect(despachos.data).toEqual([{ id: DESPACHO_A }]);

    const perfiles = await a.from("perfiles").select("despacho_id");
    expect(perfiles.data).toEqual([{ despacho_id: DESPACHO_A }]);
  });

  it("nadie puede cambiarse de despacho ni modificar otro", async () => {
    const cambio = await a.from("perfiles").update({ despacho_id: DESPACHO_B }).neq("nombre", "");
    expect(cambio.error?.code).toBe("42501");

    const otro = await a.from("despachos").update({ nombre: "Cambiado" }).eq("id", DESPACHO_B);
    expect(otro.error?.code).toBe("42501");

    const b = await entrar("otro@example.com");
    const { data } = await b.from("despachos").select("nombre");
    expect(data).toEqual([{ nombre: "Bufete Marazul" }]);
  });

  it("sin sesión no se lee nada", async () => {
    const { data, error } = await nuevoCliente().from("despachos").select("id");
    expect(data).toBeNull();
    expect(error?.code).toBe("42501");
  });

  it("quien se registra crea un despacho propio y solo ve ese", async () => {
    const nuevo = nuevoCliente();
    const email = `registro-${crypto.randomUUID()}@example.com`;
    const alta = await nuevo.auth.signUp({ email, password: "una-clave-larga-123" });
    expect(alta.error).toBeNull();
    expect((await nuevo.from("despachos").select("id")).data).toEqual([]);

    const datos = { nombre_despacho: "Despacho nuevo", nombre_persona: "Persona nueva" };
    const envios = await Promise.all([
      nuevo.rpc("crear_despacho", datos),
      nuevo.rpc("crear_despacho", datos),
    ]);
    expect(envios.map(({ error }) => error)).toEqual([null, null]);
    expect(envios[0].data).toBe(envios[1].data);
    expect((await nuevo.from("despachos").select("id")).data).toEqual([{ id: envios[0].data }]);
    expect((await nuevo.from("perfiles").select("nombre")).data).toEqual([
      { nombre: "Persona nueva" },
    ]);

    const admin = createClient(url, process.env.SUPABASE_SECRET_KEY!, {
      auth: { persistSession: false },
    });
    expect((await admin.auth.admin.deleteUser(alta.data.user!.id)).error).toBeNull();
    expect((await admin.from("despachos").delete().eq("id", envios[0].data)).error).toBeNull();
  });

  it("sin sesión no se puede crear un despacho", async () => {
    const { error } = await nuevoCliente().rpc("crear_despacho", {
      nombre_despacho: "Intruso",
      nombre_persona: "Intruso",
    });
    expect(error?.code).toBe("42501");
  });
});
