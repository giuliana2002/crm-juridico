import { describe, expect, it } from "vitest";
import { resumirAsuntos } from "./llamada";

const asunto = (id: string, estado: "abierto" | "cerrado" = "abierto") => ({
  id,
  estado,
  titulo: `Asunto ${id}`,
  fase: "estudio" as const,
  ultima: null,
});
const pendiente = (
  expediente_id: string,
  titulo: string,
  fecha: string,
  tipo: "plazo" | "papel" | "vista" | "tarea" = "plazo",
  hora: string | null = null,
) => ({ expediente_id, titulo, fecha, tipo, hora });

describe("resumen para la llamada", () => {
  it("pone primero el asunto que antes vence y deja fuera los cerrados", () => {
    const resumen = resumirAsuntos(
      [asunto("sin nada"), asunto("lejos"), asunto("cerca"), asunto("cerrado", "cerrado")],
      [
        pendiente("lejos", "Juicio", "2027-02-03"),
        pendiente("cerca", "Contestar", "2026-12-26"),
        pendiente("cerrado", "Olvidado", "2026-12-01"),
      ],
    );
    expect(resumen.map(({ id }) => id)).toEqual(["cerca", "lejos", "sin nada"]);
    expect(resumen[2]).toMatchObject({ vence: null, papeles: [] });
  });

  it("separa lo que vence de los papeles que faltan", () => {
    const [resumen] = resumirAsuntos(
      [asunto("uno")],
      [
        pendiente("uno", "Certificado", "2026-12-25", "papel"),
        pendiente("uno", "Por la tarde", "2026-12-28", "vista", "17:00:00"),
        pendiente("uno", "Por la mañana", "2026-12-28", "vista", "09:30:00"),
        pendiente("uno", "Recibos", "2026-12-30", "papel"),
      ],
    );
    expect(resumen.vence?.titulo).toBe("Por la mañana");
    expect(resumen.papeles).toEqual(["Certificado", "Recibos"]);
  });
});
