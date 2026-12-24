import { describe, expect, it } from "vitest";
import { hoy, sumarDias } from "@/lib/fechas";
import { erroresPorCampo } from "@/lib/validacion";
import { esquemaFicha, esquemaPerfil } from "./validacion";

const perfil = { nombre: "Lucía", presencia: "vacaciones", vuelta_en: "", suplente_id: "" };

describe("esquemaPerfil", () => {
  it("de vacaciones hay que decir qué día se vuelve, y ha de ser futuro", () => {
    expect(erroresPorCampo(esquemaPerfil.safeParse(perfil).error!)).toEqual({
      vuelta_en: "Pon qué día vuelves.",
    });
    expect(esquemaPerfil.safeParse({ ...perfil, vuelta_en: hoy() }).success).toBe(false);
    expect(esquemaPerfil.safeParse({ ...perfil, vuelta_en: sumarDias(hoy(), 1) }).success).toBe(
      true,
    );
  });

  it("al volver se borran la fecha y quien atendía", () => {
    const datos = esquemaPerfil.parse({
      ...perfil,
      presencia: "en_linea",
      vuelta_en: "2027-01-11",
      suplente_id: "a0000000-0000-4000-8000-000000000001",
    });
    expect(datos).toMatchObject({ vuelta_en: null, suplente_id: null });
  });
});

describe("esquemaFicha", () => {
  it("todo es opcional menos el nombre, y el DNI se comprueba", () => {
    expect(esquemaFicha.parse({ nombre: "Elena", nif: "00000014-z" })).toMatchObject({
      nif: "00000014Z",
      nacido_en: null,
      horario: null,
    });
    const { error } = esquemaFicha.safeParse({
      nombre: "Elena",
      nif: "00000014A",
      nacido_en: "2999-01-01",
    });
    expect(erroresPorCampo(error!)).toEqual({
      nif: "Revisa el número y la letra.",
      nacido_en: "Revisa la fecha.",
    });
  });
});
