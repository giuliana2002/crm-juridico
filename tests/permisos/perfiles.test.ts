import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/lib/supabase/tipos";
import { clienteSinSesion, DESPACHO_A, entrar } from "./sesion";

type Cliente = SupabaseClient<Database>;
type Cuenta = { cliente: Cliente; id: string; ficha?: string };

const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
const VACIA = {
  nif: null,
  email: null,
  telefono: null,
  direccion: null,
  nacido_en: null,
  contacto: null,
  horario: null,
} as unknown as Record<
  "nif" | "email" | "telefono" | "direccion" | "nacido_en" | "contacto" | "horario",
  string
>;

describe("perfiles y fotos", () => {
  const marca = `Prueba ${randomUUID().slice(0, 8)}`;
  const cuentas: Cuenta[] = [];
  let sistema: Cliente, otro: Cliente, abogada: Cuenta, ana: Cuenta, berto: Cuenta;

  async function crear(papel: "abogado" | "cliente"): Promise<Cuenta> {
    const email = `${randomUUID()}@example.com`;
    const password = randomUUID();
    const { data, error } = await sistema.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (error) throw error;
    let ficha: string | undefined;
    if (papel === "cliente") {
      const alta = await sistema
        .from("clientes")
        .insert({ despacho_id: DESPACHO_A, nombre: marca, notas: "Solo para el despacho" })
        .select("id")
        .single();
      ficha = alta.data!.id;
    }
    const perfil = await sistema.from("perfiles").insert({
      id: data.user.id,
      despacho_id: DESPACHO_A,
      nombre: marca,
      papel,
      cliente_id: ficha ?? null,
    });
    if (perfil.error) throw perfil.error;
    const cliente = clienteSinSesion();
    await cliente.auth.signInWithPassword({ email, password });
    const cuenta = { cliente, id: data.user.id, ficha };
    cuentas.push(cuenta);
    return cuenta;
  }

  beforeAll(async () => {
    sistema = createClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SECRET_KEY!,
      { auth: { persistSession: false } },
    );
    otro = await entrar("otro@example.com");
    [abogada, ana, berto] = await Promise.all([
      crear("abogado"),
      crear("cliente"),
      crear("cliente"),
    ]);
  });

  afterAll(async () => {
    await sistema.storage.from("fotos").remove(cuentas.map(({ id }) => id));
    for (const { id } of cuentas) await sistema.auth.admin.deleteUser(id);
    await sistema
      .from("clientes")
      .delete()
      .in(
        "id",
        cuentas.flatMap(({ ficha }) => ficha ?? []),
      );
  });

  it("cada uno cambia solo su perfil, y nunca su papel ni su acceso", async () => {
    const propio = await abogada.cliente
      .from("perfiles")
      .update({ presencia: "no_disponible" })
      .eq("id", abogada.id)
      .select("id");
    expect(propio.data).toHaveLength(1);
    const ajeno = await abogada.cliente
      .from("perfiles")
      .update({ presencia: "en_linea" })
      .eq("id", ana.id)
      .select("id");
    expect(ajeno.data).toEqual([]);
    for (const cambio of [
      { papel: "administracion" as const },
      { activo: true },
      { cliente_id: null },
    ]) {
      const { error } = await abogada.cliente.from("perfiles").update(cambio).eq("id", abogada.id);
      expect(error?.code).toBe("42501");
    }
    const sinVuelta = await abogada.cliente
      .from("perfiles")
      .update({ presencia: "vacaciones" })
      .eq("id", abogada.id);
    expect(sinVuelta.error?.code).toBe("23514");
  });

  it("el cliente cambia sus datos en su ficha, sin ver las notas ni tocar otras", async () => {
    const { error } = await ana.cliente.rpc("guardar_mi_ficha", {
      ...VACIA,
      nombre: marca,
      nif: "X0000000T",
      contacto: "Su hermana",
      horario: "manana",
    });
    expect(error).toBeNull();
    const { data } = await ana.cliente.rpc("mi_ficha").single();
    expect(data).toMatchObject({ nif: "X0000000T", contacto: "Su hermana", horario: "manana" });
    expect(data).not.toHaveProperty("notas");

    const { data: ficha } = await sistema
      .from("clientes")
      .select("nif, notas")
      .eq("id", ana.ficha!)
      .single();
    expect(ficha).toEqual({ nif: "X0000000T", notas: "Solo para el despacho" });
    const { data: ajena } = await berto.cliente.rpc("mi_ficha").single();
    expect(ajena!.nif).toBeNull();
    expect((await abogada.cliente.rpc("mi_ficha")).data).toEqual([]);
    const intento = await abogada.cliente.rpc("guardar_mi_ficha", { ...VACIA, nombre: marca });
    expect(intento.error?.code).toBe("42501");
  });

  it("el cliente ve la ficha de su equipo, no la de otros despachos ni otros clientes", async () => {
    const { data } = await ana.cliente.rpc("mi_equipo");
    const ids = data!.map(({ id }) => id);
    expect(ids).toContain(abogada.id);
    expect(ids).not.toContain(berto.id);
    expect(data!.map(({ nombre }) => nombre)).not.toContain("Andrés Marazul");
    expect((await clienteSinSesion().rpc("mi_equipo")).error?.code).toBe("42501");
  });

  it("la foto de un cliente la ven él y su despacho, y nadie más", async () => {
    const subir = (quien: Cuenta, archivo: string) =>
      quien.cliente.storage
        .from("fotos")
        .upload(archivo, JPEG, { contentType: "image/jpeg", upsert: true });
    expect((await subir(ana, ana.id)).error).toBeNull();
    expect((await subir(ana, ana.id)).error).toBeNull();
    expect((await subir(abogada, abogada.id)).error).toBeNull();
    expect((await subir(berto, ana.id)).error).not.toBeNull();
    expect((await subir(berto, `${berto.id}/otra`)).error).not.toBeNull();

    const ve = async (quien: Cliente, foto: string) =>
      (await quien.storage.from("fotos").download(foto)).data !== null;
    expect(await ve(ana.cliente, ana.id)).toBe(true);
    expect(await ve(abogada.cliente, ana.id)).toBe(true);
    expect(await ve(berto.cliente, ana.id)).toBe(false);
    expect(await ve(otro, ana.id)).toBe(false);
    expect(await ve(clienteSinSesion(), ana.id)).toBe(false);
    expect(await ve(berto.cliente, abogada.id)).toBe(true);
    expect(await ve(otro, abogada.id)).toBe(false);
  });

  it("solo se admiten fotos JPG y pequeñas", async () => {
    const fotos = berto.cliente.storage.from("fotos");
    const tipo = await fotos.upload(berto.id, JPEG, { contentType: "image/svg+xml", upsert: true });
    expect(tipo.error).not.toBeNull();
    const grande = await fotos.upload(berto.id, new Uint8Array(600 * 1024), {
      contentType: "image/jpeg",
      upsert: true,
    });
    expect(grande.error).not.toBeNull();
  });
});
