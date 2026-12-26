import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { guardarCliente } from "@/features/clientes/datos";
import {
  ALMACEN,
  buscarDocumentos,
  confirmarSubida,
  obtenerDocumento,
  obtenerEnlace,
  prepararSubida,
} from "@/features/documentos/datos";
import { guardarExpediente } from "@/features/expedientes/datos";
import type { Database } from "@/lib/supabase/tipos";
import { clienteSinSesion, DESPACHO_A, entrar } from "./sesion";

const marca = `prueba${Date.now()}`;
const cliente = crypto.randomUUID();
const otroCliente = crypto.randomUUID();
const expediente = crypto.randomUUID();
const contenido = "Contenido de prueba";
const tamano = Buffer.byteLength(contenido);
const nombre = `Demanda nº 1 & ${marca} #final.pdf`;

async function enviar(url: string, cuerpo = contenido) {
  return fetch(url, { method: "PUT", body: cuerpo, headers: { "content-type": "application/pdf" } });
}

describe("documentos", () => {
  let a: SupabaseClient<Database>;
  let b: SupabaseClient<Database>;
  let id: string;

  beforeAll(async () => {
    [a, b] = await Promise.all([entrar("demo@example.com"), entrar("otro@example.com")]);
    for (const nuevo of [cliente, otroCliente]) {
      await guardarCliente(a, { id: nuevo, nombre: marca }, { nuevo: true });
    }
    await guardarExpediente(
      a,
      { id: expediente, cliente_id: cliente, titulo: marca, materia: "civil", abierto_en: "2052-01-01" },
      { nuevo: true },
    );
    const subida = await prepararSubida(a, {
      clienteId: cliente,
      expedienteId: expediente,
      nombre,
      tamano,
    });
    if (!subida.ok) throw new Error(subida.error);
    id = subida.id;
    // Todavía no ha llegado nada: ni se confirma ni aparece.
    expect(await confirmarSubida(a, id)).toBe(false);
    expect(await obtenerDocumento(a, id)).toBeNull();
    expect((await enviar(subida.url)).status).toBe(200);
    expect(await confirmarSubida(a, id)).toBe(true);
  });

  afterAll(async () => {
    const admin = createClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SECRET_KEY!,
      { auth: { persistSession: false } },
    );
    const clientes = [cliente, otroCliente];
    const { data } = await admin.from("documentos").select("ruta").in("cliente_id", clientes);
    await admin.storage.from(ALMACEN).remove((data ?? []).map(({ ruta }) => ruta));
    await admin.from("documentos").delete().in("cliente_id", clientes);
    await admin.from("expedientes").delete().eq("id", expediente);
    const { error } = await admin.from("clientes").delete().in("id", clientes);
    expect(error).toBeNull();
  });

  it("se encuentra por su nombre, su cliente y su expediente", async () => {
    for (const texto of ["demanda nº 1", marca, `${marca} FINAL`]) {
      const { documentos } = await buscarDocumentos(a, { texto, clienteId: cliente });
      expect(documentos.map((documento) => documento.id), texto).toEqual([id]);
    }
    expect((await buscarDocumentos(a, { texto: "nada que ver", clienteId: cliente })).total).toBe(0);
    expect((await buscarDocumentos(a, { expedienteId: expediente })).total).toBe(1);
  });

  it("se abre, y se descarga con su nombre original", async () => {
    const abierto = await fetch((await obtenerEnlace(a, id))!);
    expect(await abierto.text()).toBe(contenido);
    expect(abierto.headers.get("content-type")).toBe("application/pdf");

    const descarga = await fetch((await obtenerEnlace(a, id, { descargar: true }))!);
    const cabecera = decodeURIComponent(descarga.headers.get("content-disposition") ?? "");
    expect(cabecera).toContain("attachment");
    expect(cabecera).toContain(nombre);
  });

  it("otro despacho no lo encuentra, no lo abre y no puede adivinar su ruta", async () => {
    expect(await obtenerDocumento(b, id)).toBeNull();
    expect(await obtenerEnlace(b, id)).toBeNull();
    expect((await buscarDocumentos(b, { texto: marca })).total).toBe(0);
    for (const intruso of [b, clienteSinSesion()]) {
      const almacen = intruso.storage.from(ALMACEN);
      expect((await almacen.download(`${DESPACHO_A}/${id}`)).error).not.toBeNull();
      expect((await almacen.createSignedUrl(`${DESPACHO_A}/${id}`, 60)).error).not.toBeNull();
      expect((await almacen.list(DESPACHO_A)).data ?? []).toEqual([]);
      expect(
        (await almacen.upload(`${DESPACHO_A}/${crypto.randomUUID()}`, contenido)).error,
      ).not.toBeNull();
    }
  });

  it("no se puede sustituir ni borrar un archivo ya subido", async () => {
    const almacen = a.storage.from(ALMACEN);
    const ruta = `${DESPACHO_A}/${id}`;
    expect((await almacen.upload(ruta, "otro", { upsert: true })).error).not.toBeNull();
    await almacen.remove([ruta]);
    expect(await (await fetch((await obtenerEnlace(a, id))!)).text()).toBe(contenido);
  });

  it("no va a un expediente de otro cliente ni a un cliente de otro despacho", async () => {
    const datos = { clienteId: otroCliente, expedienteId: expediente, nombre, tamano };
    expect((await prepararSubida(a, datos)).ok).toBe(false);
    expect((await prepararSubida(b, { ...datos, expedienteId: null })).ok).toBe(false);
  });

  it("una subida a medias no se confirma", async () => {
    const subida = await prepararSubida(a, {
      clienteId: cliente,
      expedienteId: null,
      nombre: "a medias.pdf",
      tamano,
    });
    if (!subida.ok) throw new Error(subida.error);
    await enviar(subida.url, contenido.slice(0, 5));
    expect(await confirmarSubida(a, subida.id)).toBe(false);
    expect((await buscarDocumentos(a, { clienteId: cliente })).total).toBe(1);
  });

  it("no admite archivos vacíos ni de más de 50 MB", async () => {
    const datos = { clienteId: cliente, expedienteId: null, nombre };
    expect(await prepararSubida(a, { ...datos, tamano: 0 })).toMatchObject({ ok: false });
    expect(await prepararSubida(a, { ...datos, tamano: 50 * 1024 * 1024 + 1 })).toEqual({
      ok: false,
      error: "El archivo supera los 50 MB.",
    });
  });
});
