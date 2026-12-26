import { describe, expect, it } from "vitest";
import { anterior, avanzar, rastro, type Parada } from "./camino";

const inicio = { href: "/", nombre: "Inicio" };
const clientes = { href: "/clientes?q=elena", nombre: "Clientes" };
const elena = { href: "/clientes/1", nombre: "Elena" };
const carpeta = { href: "/expedientes/1", nombre: "Despido", pestana: "Resumen" };
const plazos = { href: "/expedientes/1?parte=plazos", nombre: "Despido", pestana: "Plazos" };
const actividad = {
  href: "/expedientes/1?parte=actividad",
  nombre: "Despido",
  pestana: "Actividad",
};
const nuevo = { href: "/clientes/nuevo", nombre: "Nuevo cliente", formulario: true };

const recorrer = (...paradas: Parada[]) => paradas.reduce<Parada[]>(avanzar, []);
const volver = (...paradas: Parada[]) =>
  anterior(recorrer(...paradas.slice(0, -1)), paradas.at(-1)!, inicio);

describe("camino", () => {
  it("vuelve por donde se vino y conserva la búsqueda", () => {
    expect(volver(inicio, clientes, elena)).toMatchObject({
      href: "/clientes?q=elena",
      nombre: "Clientes",
    });
    expect(volver(elena, carpeta)).toMatchObject({ nombre: "Elena" });
  });

  it("sin camino lleva a la pantalla de la que cuelga", () => {
    expect(volver(elena)).toEqual(inicio);
  });

  it("desde una pestaña vuelve a aquella por la que se entró", () => {
    expect(volver(elena, carpeta, plazos)).toMatchObject({ href: carpeta.href, nombre: "Resumen" });
    expect(volver(elena, carpeta, plazos, actividad)).toMatchObject({ nombre: "Resumen" });
    expect(volver(elena, plazos, carpeta)).toMatchObject({ nombre: "Plazos" });
  });

  it("no da vueltas al volver a una pantalla ya visitada", () => {
    expect(recorrer(inicio, elena, carpeta, elena)).toEqual([inicio, elena]);
  });

  it("no vuelve a un formulario terminado", () => {
    expect(volver(clientes, nuevo, elena)).toMatchObject({ nombre: "Clientes" });
  });

  it("el rastro va desde la última sección, sin repetir pantalla", () => {
    const nombres = (camino: Parada[], actual: Parada) =>
      rastro(camino, actual, inicio).map(({ nombre }) => nombre);
    expect(nombres(recorrer(inicio, clientes, elena, carpeta), plazos)).toEqual([
      "Clientes",
      "Elena",
    ]);
    expect(nombres(recorrer(inicio, carpeta, plazos), elena)).toEqual(["Inicio", "Despido"]);
    expect(nombres([], elena)).toEqual(["Inicio"]);
    expect(nombres(recorrer(elena), clientes)).toEqual([]);
  });

  it("registrar dos veces la misma pantalla no cambia nada", () => {
    const una = recorrer(inicio, clientes);
    expect(avanzar(una, clientes)).toEqual(una);
    expect(avanzar(una, { href: "/clientes", nombre: "Clientes" })).toHaveLength(2);
  });
});
