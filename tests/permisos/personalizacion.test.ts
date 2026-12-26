import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/lib/supabase/tipos";
import { clienteSinSesion, DESPACHO_A, entrar } from "./sesion";

type Cliente = SupabaseClient<Database>;
const DESPACHO_B = "b0000000-0000-4000-8000-000000000001";
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]);

describe("personalización", () => {
  let sistema: Cliente, abogado: Cliente, elena: Cliente, otro: Cliente;

  beforeAll(async () => {
    sistema = createClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SECRET_KEY!,
      { auth: { persistSession: false } },
    );
    [abogado, elena, otro] = await Promise.all(
      ["abogado", "cliente", "otro"].map((quien) => entrar(`${quien}@example.com`)),
    );
  });

  afterAll(async () => {
    await sistema.storage.from("logotipos").remove([DESPACHO_B]);
    await sistema.from("despachos").update({ color: "bosque" }).eq("id", DESPACHO_B);
  });

  it("solo la administración cambia su despacho, y solo el suyo", async () => {
    for (const cliente of [abogado, elena, otro]) {
      const { data } = await cliente
        .from("despachos")
        .update({ color: "vino" })
        .eq("id", DESPACHO_A)
        .select("id");
      expect(data).toEqual([]);
    }
    const propio = await otro
      .from("despachos")
      .update({ color: "vino" })
      .eq("id", DESPACHO_B)
      .select("color");
    expect(propio.data).toEqual([{ color: "vino" }]);
    const { error } = await otro
      .from("despachos")
      .update({ recibe_solicitudes: true })
      .eq("id", DESPACHO_B);
    expect(error?.code).toBe("42501");
  });

  it("solo la administración sube el logotipo, y cualquiera lo ve", async () => {
    const subir = (cliente: Cliente, despacho: string) =>
      cliente.storage
        .from("logotipos")
        .upload(despacho, PNG, { contentType: "image/png", upsert: true });
    for (const cliente of [abogado, elena, otro]) {
      expect((await subir(cliente, DESPACHO_A)).error).not.toBeNull();
    }
    expect((await subir(otro, DESPACHO_B)).error).toBeNull();
    expect((await subir(otro, DESPACHO_B)).error).toBeNull();
    const { data } = clienteSinSesion().storage.from("logotipos").getPublicUrl(DESPACHO_B);
    expect((await fetch(data.publicUrl)).status).toBe(200);
  });

  it("los expedientes se ordenan por su próximo plazo pendiente", async () => {
    const { data } = await abogado
      .from("expedientes")
      .select("proximo_plazo, plazos (fecha)")
      .eq("plazos.hecho", false)
      .order("proximo_plazo", { nullsFirst: false });
    const fechas = data!.map(({ proximo_plazo }) => proximo_plazo as string | null);
    const conPlazo = fechas.filter((fecha) => fecha !== null);
    expect(conPlazo.length).toBeGreaterThan(1);
    expect(fechas).toEqual([...conPlazo.toSorted(), ...fechas.filter((fecha) => fecha === null)]);
    for (const { proximo_plazo, plazos } of data!) {
      expect(proximo_plazo ?? null).toBe(plazos.map(({ fecha }) => fecha).sort()[0] ?? null);
    }
  });
});
