import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { beforeAll, describe, expect, it } from "vitest";
import { ALMACEN, buscarDocumentos, type Documento } from "@/features/documentos/datos";
import { EJEMPLOS } from "@/features/lectura/ejemplos";
import { idPropuesta, leerDocumento, type Lectura } from "@/features/lectura/lectura";
import type { Database } from "@/lib/supabase/tipos";
import { DESPACHO_A, entrar } from "./sesion";

const admin = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);

/** Texto de un PDF de la demo, que lo guarda sin comprimir. */
async function textoDe(ruta: string) {
  const { data } = await admin.storage.from(ALMACEN).download(ruta);
  const pdf = Buffer.from(await data!.arrayBuffer()).toString("latin1");
  return [...pdf.matchAll(/^\((.*)\) Tj/gm)]
    .map(([, linea]) => linea.replace(/\\([\\()])/g, "$1"))
    .join(" ")
    .replace(/\s+/g, " ");
}

describe("lectura simulada de documentos", () => {
  let a: SupabaseClient<Database>;
  let leidos: { documento: Documento; lectura: Lectura | null; texto: string }[];

  beforeAll(async () => {
    a = await entrar("demo@example.com");
    const { documentos } = await buscarDocumentos(a);
    leidos = await Promise.all(
      documentos
        .filter(({ id }) => id.startsWith("f0000000-0000-4000-8000-"))
        .map(async (documento) => ({
          documento,
          lectura: await leerDocumento(a, documento),
          texto: await textoDe(documento.ruta),
        })),
    );
  });

  it("lee todos los documentos de ejemplo, cada uno con su lectura", () => {
    expect(leidos).toHaveLength(Object.keys(EJEMPLOS).length);
    expect(
      leidos.filter(({ lectura }) => !lectura).map(({ documento }) => documento.nombre),
    ).toEqual([]);
    expect(new Set(leidos.map(({ lectura }) => lectura)).size).toBe(leidos.length);
  });

  it("no se inventa nombres, fechas ni citas: todo está en el documento", () => {
    const largo = new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
    for (const { documento, lectura, texto } of leidos) {
      for (const { nombre } of lectura!.partes) expect(texto, documento.nombre).toContain(nombre);
      for (const { fecha, cita } of lectura!.fechas) {
        expect(texto, documento.nombre).toContain(cita);
        expect(cita).toContain(largo.format(new Date(fecha)));
      }
      for (const { fecha, hora } of lectura!.propuestas) {
        if (fecha) expect(lectura!.fechas.map((dato) => dato.fecha)).toContain(fecha);
        if (hora) expect(texto).toContain(hora);
      }
    }
  });

  it("las cifras del resumen están en el documento", () => {
    for (const { documento, lectura, texto } of leidos) {
      for (const [cifra] of lectura!.resumen.matchAll(/\d[\d./]*\d|\d/g)) {
        expect(texto, documento.nombre).toContain(cifra);
      }
    }
  });

  it("de un documento que no es de ejemplo no dice nada, aunque se llame igual", async () => {
    const id = crypto.randomUUID();
    const ruta = `${DESPACHO_A}/${id}`;
    const contenido = "%PDF-1.4 otro contenido";
    try {
      expect((await admin.storage.from(ALMACEN).upload(ruta, contenido)).error).toBeNull();
      const { error } = await admin.from("documentos").insert({
        id,
        despacho_id: DESPACHO_A,
        cliente_id: "c0000000-0000-4000-8000-000000000001",
        nombre: "Carta de despido.pdf",
        tamano: contenido.length,
        estado: "listo",
      });
      expect(error).toBeNull();
      expect(await leerDocumento(a, { ruta, tamano: contenido.length })).toBeNull();
      // Uno grande ni siquiera se descarga.
      expect(await leerDocumento(a, { ruta: "no/existe", tamano: 1024 * 1024 })).toBeNull();
    } finally {
      await admin.storage.from(ALMACEN).remove([ruta]);
      await admin.from("documentos").delete().eq("id", id);
    }
  });

  it("otro despacho no puede leerlo", async () => {
    const b = await entrar("otro@example.com");
    await expect(leerDocumento(b, leidos[0].documento)).rejects.toThrow();
  });

  it("cada propuesta tiene siempre el mismo identificador, distinto de las demás", () => {
    const id = idPropuesta("un-documento", "Juicio");
    expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-8[0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(idPropuesta("un-documento", "Juicio")).toBe(id);
    expect(idPropuesta("otro-documento", "Juicio")).not.toBe(id);
    expect(idPropuesta("un-documento", "Tarea")).not.toBe(id);
  });
});
