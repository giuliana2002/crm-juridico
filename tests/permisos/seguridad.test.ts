import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import type { Database } from "@/lib/supabase/tipos";
import { codigoTemporal } from "../codigo-temporal";
import { clienteSinSesion, DESPACHO_A, entrar } from "./sesion";

const jefe = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);
const marca = `Prueba seguridad ${Date.now()}`;
const creadas: string[] = [];

const clave = () => randomBytes(12).toString("base64url");
const ipNueva = () => `203.0.113.${randomBytes(1)[0]}-${randomBytes(4).toString("hex")}`;

async function cuentaDeAdministracion() {
  const email = `seguridad-${randomBytes(6).toString("hex")}@example.com`;
  const password = clave();
  const { data, error } = await jefe.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) throw error;
  creadas.push(data.user.id);
  await jefe.from("perfiles").insert({
    id: data.user.id,
    despacho_id: DESPACHO_A,
    nombre: marca,
    papel: "administracion",
  });
  const cliente = clienteSinSesion();
  await cliente.auth.signInWithPassword({ email, password });
  return { cliente, email, password, id: data.user.id };
}

/** Como si llamara alguien desde esa dirección de internet. */
function desde(ip: string) {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false }, global: { headers: { "cf-connecting-ip": ip } } },
  );
}

afterAll(async () => {
  await jefe.from("solicitudes").delete().like("nombre", `${marca}%`);
  for (const id of creadas) {
    await jefe.from("perfiles").delete().eq("id", id);
    await jefe.auth.admin.deleteUser(id);
  }
});

describe("contraseña y correo", () => {
  it("la contraseña solo cambia con la actual", async () => {
    const { cliente, email, password } = await cuentaDeAdministracion();
    const nueva = clave();
    expect((await cliente.auth.updateUser({ password: nueva })).error).not.toBeNull();
    expect(
      (await cliente.auth.updateUser({ password: nueva, current_password: clave() })).error,
    ).not.toBeNull();
    expect(
      (await cliente.auth.updateUser({ password: nueva, current_password: password })).error,
    ).toBeNull();
    const otra = clienteSinSesion();
    expect((await otra.auth.signInWithPassword({ email, password: nueva })).error).toBeNull();
  });

  it("el correo de una cuenta del despacho no se cambia con la sesión", async () => {
    const { cliente, email, id } = await cuentaDeAdministracion();
    await cliente.auth.updateUser({ email: `otro-${email}` });
    expect((await jefe.auth.admin.getUserById(id)).data.user?.email).toBe(email);
  });

  it("nadie se queda una cuenta de prueba compartida, aunque sepa su contraseña", async () => {
    const demo = await entrar("demo@example.com");
    const cambio = await demo.auth.updateUser({
      password: clave(),
      current_password: process.env.DEMO_PASSWORD!,
    });
    expect(cambio.error).not.toBeNull();
    expect((await demo.auth.mfa.enroll({ factorType: "totp" })).error).not.toBeNull();
    const { data: yo } = await demo.auth.getUser();
    const quitar = await demo.from("perfiles").update({ compartida: false }).eq("id", yo.user!.id);
    expect(quitar.error?.code).toBe("42501");
    await entrar("demo@example.com");
  });
});

describe("segundo paso", () => {
  it("con el segundo paso puesto, la contraseña sola no enseña nada", async () => {
    const { cliente, email, password } = await cuentaDeAdministracion();
    const { data: factor, error } = await cliente.auth.mfa.enroll({ factorType: "totp" });
    expect(error).toBeNull();
    const verificado = await cliente.auth.mfa.challengeAndVerify({
      factorId: factor!.id,
      code: codigoTemporal(factor!.totp!.secret),
    });
    expect(verificado.error).toBeNull();
    expect((await cliente.from("clientes").select("id").limit(1)).data).toHaveLength(1);

    const ladron = clienteSinSesion();
    await ladron.auth.signInWithPassword({ email, password });
    for (const tabla of [
      "perfiles",
      "despachos",
      "clientes",
      "documentos",
      "solicitudes",
    ] as const) {
      expect((await ladron.from(tabla).select("*").limit(1)).data, tabla).toEqual([]);
    }
    expect((await ladron.rpc("mi_equipo")).data).toEqual([]);
    expect((await ladron.storage.from("documentos").list(DESPACHO_A)).data).toEqual([]);
    expect((await ladron.rpc("invitar", { para: "abogado", persona: marca })).error?.code).toBe(
      "42501",
    );
    expect((await ladron.auth.mfa.unenroll({ factorId: factor!.id })).error).not.toBeNull();
  });
});

describe("frenos", () => {
  it("a los ocho fallos esa persona espera, y las demás no", async () => {
    const web = clienteSinSesion();
    const correo = `${randomBytes(6).toString("hex")}@example.com`;
    const ip = ipNueva();
    for (let i = 0; i < 8; i++) {
      expect((await web.rpc("puede_entrar", { correo, ip })).data).toBe(true);
    }
    expect((await web.rpc("puede_entrar", { correo, ip })).data).toBe(false);
    expect((await web.rpc("puede_entrar", { correo: correo.toUpperCase(), ip })).data).toBe(false);
    expect((await web.rpc("puede_entrar", { correo, ip: ipNueva() })).data).toBe(true);
  });

  it("probar muchas cuentas desde el mismo sitio también se frena", async () => {
    const web = clienteSinSesion();
    const ip = ipNueva();
    const respuestas = [];
    for (let i = 0; i < 41; i++) {
      respuestas.push((await web.rpc("puede_entrar", { correo: `${i}-${marca}`, ip })).data);
    }
    expect(respuestas.filter(Boolean)).toHaveLength(40);
  });

  it("insistir con una cuenta ya frenada no frena a las demás del mismo sitio", async () => {
    const web = clienteSinSesion();
    const ip = ipNueva();
    for (let i = 0; i < 50; i++) await web.rpc("puede_entrar", { correo: `una-${marca}`, ip });
    expect((await web.rpc("puede_entrar", { correo: `otra-${marca}`, ip })).data).toBe(true);
  });

  it("entrar bien pone el contador a cero", async () => {
    const { cliente, email } = await cuentaDeAdministracion();
    const ip = ipNueva();
    for (let i = 0; i < 8; i++) await cliente.rpc("puede_entrar", { correo: email, ip });
    expect((await clienteSinSesion().rpc("he_entrado", { ip })).error?.code).toBe("42501");
    expect((await cliente.rpc("he_entrado", { ip })).error).toBeNull();
    expect((await cliente.rpc("puede_entrar", { correo: email, ip })).data).toBe(true);
  });

  it("muchas personas entrando a la vez desde el mismo sitio no se estorban", async () => {
    const { cliente, email } = await cuentaDeAdministracion();
    const web = clienteSinSesion();
    const ip = ipNueva();
    const entradas = Array.from({ length: 150 }, async () => {
      const entrar = await web.rpc("puede_entrar", { correo: email, ip });
      const dentro = await cliente.rpc("he_entrado", { ip });
      return entrar.error ?? dentro.error;
    });
    expect((await Promise.all(entradas)).filter(Boolean)).toEqual([]);
  });

  it("quien manda solicitudes en cadena se frena solo a sí mismo", async () => {
    const pedir = (cliente: ReturnType<typeof desde>, n: number) =>
      cliente.rpc("pedir_acceso", {
        para: "cliente",
        nombre: `${marca} ${n}`,
        telefono: "600 000 000",
        motivo: "Prueba",
        horario: "tarde",
      });
    const pesado = desde(ipNueva());
    for (let i = 0; i < 5; i++) expect((await pedir(pesado, i)).error).toBeNull();
    expect((await pedir(pesado, 5)).error?.code).toBe("P0001");
    expect((await pedir(desde(ipNueva()), 6)).error).toBeNull();
  });
});
