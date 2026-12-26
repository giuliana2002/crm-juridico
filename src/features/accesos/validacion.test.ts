import { describe, expect, it } from "vitest";
import { erroresPorCampo } from "@/lib/validacion";
import { esquemaSolicitudCliente, estadoInvitacion } from "./validacion";

describe("solicitud de un cliente", () => {
  const datos = {
    nombre: " Nuria Vidal ",
    motivo: "Me han despedido",
    telefono: "+34 600 000 201",
    horario: "tarde",
    permiso: "si",
  };

  it("acepta lo mínimo y quita los espacios", () => {
    expect(esquemaSolicitudCliente.parse(datos).nombre).toBe("Nuria Vidal");
  });

  it("dice qué falta en cada campo", () => {
    const { error } = esquemaSolicitudCliente.safeParse({
      nombre: "",
      motivo: " ",
      telefono: "600",
    });
    expect(erroresPorCampo(error!)).toEqual({
      nombre: "Escribe tu nombre.",
      motivo: "Cuéntanos qué ha pasado, aunque sea en una frase.",
      telefono: "Escribe un teléfono completo.",
      horario: "Elige cuándo te llamamos.",
      permiso: "Marca la casilla para poder enviarla.",
    });
  });
});

describe("estadoInvitacion", () => {
  const vigente = { usada_en: null, anulada_en: null, caduca_en: "2026-12-31T10:00:00Z" };
  const ahora = new Date("2026-12-24T10:00:00Z");

  it("distingue usada, anulada, caducada y vigente", () => {
    expect(estadoInvitacion(vigente, ahora)).toBe("vigente");
    expect(estadoInvitacion(vigente, new Date("2026-12-31T10:00:00Z"))).toBe("caducada");
    expect(estadoInvitacion({ ...vigente, anulada_en: "2026-12-24" }, ahora)).toBe("anulada");
    expect(estadoInvitacion({ ...vigente, usada_en: "2026-12-24" }, ahora)).toBe("usada");
  });
});
