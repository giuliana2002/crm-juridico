import { beforeAll, describe, expect, it } from "vitest";
import { buscarTodo } from "@/features/busqueda/datos";
import { entrar } from "./sesion";

/** Usa los datos de `npm run datos-demo`. */
describe("búsqueda general", () => {
  let a: Awaited<ReturnType<typeof entrar>>;
  let b: typeof a;

  beforeAll(async () => {
    [a, b] = await Promise.all([entrar("demo@example.com"), entrar("otro@example.com")]);
  });

  it.each(["elena prieto", "600 000 141", "+34 600000141", "00000014-z"])(
    "«%s» devuelve a la clienta y también su expediente",
    async (texto) => {
      const { clientes, expedientes } = await buscarTodo(a, texto);
      expect(clientes.map(({ titulo }) => titulo)).toEqual(["Elena Prieto Sanz"]);
      expect(expedientes.map(({ titulo }) => titulo)).toContain("Despido de Elena Prieto");
    },
  );

  it("encuentra un expediente por sus autos y un documento por su nombre", async () => {
    const autos = await buscarTodo(a, "912/2026");
    expect(autos.expedientes.map(({ titulo }) => titulo)).toEqual(["Despido de Elena Prieto"]);
    expect(autos.clientes).toEqual([]);
    const { documentos } = await buscarTodo(a, "nominas 2026.pdf");
    expect(documentos).toMatchObject([
      { titulo: "Nóminas 2026.pdf", detalle: "Despido de Elena Prieto" },
    ]);
  });

  it("otro despacho no encuentra nada, y una sola letra no busca", async () => {
    const nada = { clientes: [], expedientes: [], documentos: [] };
    expect(await buscarTodo(b, "elena")).toEqual(nada);
    expect(await buscarTodo(a, "e")).toEqual(nada);
  });
});
