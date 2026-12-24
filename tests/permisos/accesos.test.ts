import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/lib/supabase/tipos";
import { clienteSinSesion, DESPACHO_A, entrar } from "./sesion";

type Cliente = SupabaseClient<Database>;
const ELENA = "c0000000-0000-4000-8000-000000000001";

describe("quién entra al despacho", () => {
  let lucia: Cliente, daniel: Cliente, elena: Cliente, otro: Cliente, sistema: Cliente;
  const marca = `Prueba ${randomUUID().slice(0, 8)}`;
  const cuentas: string[] = [];

  /** Cuenta recién creada, todavía sin despacho. */
  async function cuentaNueva() {
    const cliente = clienteSinSesion();
    const { data, error } = await cliente.auth.signUp({
      email: `${randomUUID()}@example.com`,
      password: randomUUID(),
    });
    if (error) throw error;
    cuentas.push(data.user!.id);
    return { cliente, id: data.user!.id };
  }

  async function invitar(papel: "abogado" | "cliente", ficha?: string) {
    const { data, error } = await lucia.rpc("invitar", { para: papel, persona: marca, ficha });
    if (error) throw error;
    return data;
  }

  beforeAll(async () => {
    [lucia, daniel, elena, otro] = await Promise.all(
      ["demo", "abogado", "cliente", "otro"].map((nombre) => entrar(`${nombre}@example.com`)),
    );
    sistema = createClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SECRET_KEY!,
      { auth: { persistSession: false } },
    );
  });

  afterAll(async () => {
    await sistema.from("invitaciones").delete().eq("nombre", marca);
    await sistema.from("solicitudes").delete().eq("nombre", marca);
    for (const id of cuentas) await sistema.auth.admin.deleteUser(id);
    await sistema.from("clientes").delete().eq("nombre", marca);
  });

  it("un cliente solo ve su perfil, el nombre del despacho y la fase de sus asuntos", async () => {
    for (const tabla of [
      "clientes",
      "expedientes",
      "actuaciones",
      "documentos",
      "plazos",
      "solicitudes",
      "invitaciones",
    ] as const) {
      const { data } = await elena.from(tabla).select("id");
      expect(data, tabla).toEqual([]);
    }
    expect((await elena.from("expedientes_buscables").select("id")).data).toEqual([]);
    expect((await elena.from("documentos_listos").select("id")).data).toEqual([]);
    expect((await elena.from("perfiles").select("nombre")).data).toEqual([
      { nombre: "Elena Prieto Sanz" },
    ]);
    expect((await elena.from("despachos").select("id")).data).toEqual([{ id: DESPACHO_A }]);

    const { data: asuntos } = await elena.rpc("mis_asuntos");
    expect(asuntos?.map(({ titulo }) => titulo).sort()).toEqual([
      "Despido de Elena Prieto",
      "Paro de Elena Prieto",
    ]);
    expect((await lucia.rpc("mis_asuntos")).data).toEqual([]);
  });

  it("un cliente no puede escribir en el despacho ni subir archivos", async () => {
    const alta = await elena.from("clientes").insert({ nombre: marca });
    expect(alta.error).not.toBeNull();
    const papel = await elena
      .from("perfiles")
      .update({ papel: "administracion" })
      .neq("nombre", "");
    expect(papel.error?.code).toBe("42501");
    const subida = await elena.storage
      .from("documentos")
      .upload(`${DESPACHO_A}/${randomUUID()}`, new Blob(["x"]));
    expect(subida.error).not.toBeNull();
  });

  it("solo la administración ve y responde las solicitudes, invita y quita accesos", async () => {
    const codigo = await invitar("abogado");
    const { data: solicitud } = await lucia.from("solicitudes").select("id").limit(1).single();
    const { data: invitacion } = await lucia
      .from("invitaciones")
      .select("id")
      .eq("nombre", marca)
      .limit(1)
      .single();
    const { data: perfil } = await lucia
      .from("perfiles")
      .select("id")
      .eq("papel", "abogado")
      .limit(1)
      .single();

    for (const persona of [daniel, elena]) {
      expect((await persona.from("solicitudes").select("id")).data).toEqual([]);
      expect((await persona.from("invitaciones").select("id")).data).toEqual([]);
      const intentos = await Promise.all([
        persona.rpc("aceptar_solicitud", { solicitud: solicitud!.id }),
        persona.rpc("rechazar_solicitud", { solicitud: solicitud!.id }),
        persona.rpc("invitar", { para: "abogado", persona: marca }),
        persona.rpc("renovar_invitacion", { invitacion: invitacion!.id }),
        persona.rpc("anular_invitacion", { invitacion: invitacion!.id }),
        persona.rpc("cambiar_acceso", { persona: perfil!.id, permitir: false }),
      ]);
      for (const { error } of intentos) expect(error?.code).toBe("42501");
    }

    // La administración de otro despacho no toca este.
    expect((await otro.from("solicitudes").select("id")).data).toEqual([]);
    expect((await otro.rpc("aceptar_solicitud", { solicitud: solicitud!.id })).error?.code).toBe(
      "P0002",
    );
    await otro.rpc("anular_invitacion", { invitacion: invitacion!.id });
    await otro.rpc("cambiar_acceso", { persona: perfil!.id, permitir: false });
    expect((await clienteSinSesion().rpc("mirar_codigo", { codigo })).data).toHaveLength(1);
    expect((await daniel.from("clientes").select("id").limit(1)).data).toHaveLength(1);
  });

  it("no se puede invitar a la ficha de otro despacho ni leer el resumen de un código", async () => {
    const ajena = await otro.rpc("invitar", { para: "cliente", persona: marca, ficha: ELENA });
    expect(ajena.error?.code).toBe("23503");
    const resumen = await lucia.from("invitaciones").select("resumen");
    expect(resumen.error?.code).toBe("42501");
  });

  it("una cuenta sin código no ve nada", async () => {
    const { cliente } = await cuentaNueva();
    expect((await cliente.from("despachos").select("id")).data).toEqual([]);
    expect((await cliente.from("clientes").select("id")).data).toEqual([]);
    expect(
      (await cliente.rpc("canjear_codigo", { codigo: "AB-0000-0000", persona: "X" })).data,
    ).toBe(false);
  });

  it("un código sirve una vez, y da el papel con el que se creó", async () => {
    const codigo = await invitar("abogado");
    expect(codigo).toMatch(/^AB-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/);
    expect((await clienteSinSesion().rpc("mirar_codigo", { codigo })).data).toMatchObject([
      { papel: "abogado", nombre: marca, despacho: "Robledo y Asociados" },
    ]);
    const primera = await cuentaNueva();
    const segunda = await cuentaNueva();
    const escrito = codigo.toLowerCase().replaceAll("-", " ");
    const canjes = await Promise.all(
      [primera, segunda].map(({ cliente }) =>
        cliente.rpc("canjear_codigo", { codigo: escrito, persona: marca }),
      ),
    );
    expect(canjes.map(({ data }) => data).sort()).toEqual([false, true]);
    expect((await clienteSinSesion().rpc("mirar_codigo", { codigo })).data).toEqual([]);
  });

  it("los códigos caducados, anulados o cambiados no valen", async () => {
    const mirar = async (codigo: string) =>
      (await clienteSinSesion().rpc("mirar_codigo", { codigo })).data?.length;
    const codigo = await invitar("cliente", ELENA);
    const { data } = await lucia
      .from("invitaciones")
      .select("id")
      .eq("nombre", marca)
      .eq("papel", "cliente")
      .order("creado_en", { ascending: false })
      .limit(1)
      .single();
    const invitacion = data!.id;

    await lucia.rpc("anular_invitacion", { invitacion });
    expect(await mirar(codigo)).toBe(0);
    const { data: nuevo } = await lucia.rpc("renovar_invitacion", { invitacion });
    expect(await mirar(codigo)).toBe(0);
    expect(await mirar(nuevo!)).toBe(1);
    await sistema.from("invitaciones").update({ caduca_en: "2020-01-01" }).eq("id", invitacion);
    expect(await mirar(nuevo!)).toBe(0);
    const { cliente } = await cuentaNueva();
    expect((await cliente.rpc("canjear_codigo", { codigo: nuevo!, persona: marca })).data).toBe(
      false,
    );
  });

  it("al quitar el acceso se deja de ver todo en el momento", async () => {
    const codigo = await invitar("abogado");
    const { cliente, id } = await cuentaNueva();
    await cliente.rpc("canjear_codigo", { codigo, persona: marca });
    const ve = async () => (await cliente.from("clientes").select("id").limit(1)).data?.length;
    expect(await ve()).toBe(1);

    await lucia.rpc("cambiar_acceso", { persona: id, permitir: false });
    expect(await ve()).toBe(0);
    expect((await cliente.from("perfiles").select("id")).data).toEqual([]);
    await lucia.rpc("cambiar_acceso", { persona: id, permitir: true });
    expect(await ve()).toBe(1);

    const { data: yo } = await lucia.auth.getUser();
    const propio = await lucia.rpc("cambiar_acceso", { persona: yo.user!.id, permitir: false });
    expect(propio.error?.code).toBe("42501");
  });

  it("una solicitud sin cuenta llega una vez, y aceptarla abre una ficha nueva", async () => {
    const web = clienteSinSesion();
    const datos = {
      para: "cliente" as const,
      nombre: marca,
      telefono: "600 000 299",
      motivo: "Prueba",
      horario: "tarde",
    };
    expect((await web.rpc("pedir_acceso", datos)).error).toBeNull();
    expect((await web.rpc("pedir_acceso", datos)).error).toBeNull();
    expect((await web.rpc("pedir_acceso", { ...datos, telefono: undefined })).error?.code).toBe(
      "23514",
    );
    expect((await web.rpc("pedir_acceso", { ...datos, para: "administracion" })).error?.code).toBe(
      "23514",
    );
    expect((await web.from("solicitudes").select("id")).error?.code).toBe("42501");

    const { data: lista } = await lucia.from("solicitudes").select("id").eq("nombre", marca);
    expect(lista).toHaveLength(1);
    const solicitud = lista![0].id;

    await lucia.rpc("rechazar_solicitud", { solicitud });
    expect((await lucia.rpc("aceptar_solicitud", { solicitud })).error?.code).toBe("P0002");
    await lucia.rpc("rechazar_solicitud", { solicitud, deshacer: true });

    const { data: codigo } = await lucia.rpc("aceptar_solicitud", { solicitud });
    expect(codigo).toMatch(/^CL-/);
    expect((await lucia.rpc("aceptar_solicitud", { solicitud })).error?.code).toBe("P0002");
    const { data: ficha } = await lucia
      .from("clientes")
      .select("telefono, estado, notas, horario")
      .eq("nombre", marca)
      .single();
    expect(ficha).toEqual({
      telefono: "600 000 299",
      estado: "potencial",
      notas: "Prueba",
      horario: "tarde",
    });
  });
});
