import { z } from "zod";
import { claves, fechaObligatoria } from "@/lib/validacion";

export const TIPOS = {
  plazo: "Plazo",
  vista: "Juicio o cita",
  tarea: "Tarea",
  papel: "Papel que falta",
} as const;

export const esquemaPlazo = z.object({
  id: z.uuid(),
  expediente_id: z.uuid("Elige el expediente."),
  tipo: z.enum(claves(TIPOS)).default("plazo"),
  titulo: z
    .string()
    .trim()
    .min(1, "Escribe qué hay que hacer.")
    .max(200, "El texto es demasiado largo."),
  fecha: fechaObligatoria,
  hora: z
    .string()
    .regex(/^(([01]\d|2[0-3]):[0-5]\d)?$/, "La hora no es correcta.")
    .nullish()
    .transform((valor) => valor || null),
});
export type DatosPlazo = z.input<typeof esquemaPlazo>;
export type ErroresPlazo = Partial<Record<keyof DatosPlazo | "general", string>>;
