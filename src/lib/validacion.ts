import { z } from "zod";

export const opcional = (maximo: number, mensaje: string) =>
  z
    .string()
    .trim()
    .max(maximo, mensaje)
    .transform((valor) => valor || null)
    .nullish()
    .transform((valor) => valor ?? null);

export const fechaOpcional = z
  .union([z.literal(""), z.iso.date("La fecha no es correcta.")], "La fecha no es correcta.")
  .nullish()
  .transform((valor) => valor || null);

/** Las claves de un catálogo, para `z.enum`. */
export function claves<T extends string>(opciones: Record<T, string>) {
  return Object.keys(opciones) as [T, ...T[]];
}

export const fechaObligatoria = z.iso
  .date("Pon una fecha correcta.")
  .refine((fecha) => fecha >= "1950-01-01" && fecha <= "2100-12-31", "Revisa el año.");

/** Primer error de cada campo, para enseñarlo junto a él. */
export function erroresPorCampo<Campo extends string>(
  error: z.ZodError,
): Partial<Record<Campo | "general", string>> {
  const errores: Partial<Record<string, string>> = {};
  for (const { path, message } of error.issues) errores[String(path[0] ?? "general")] ??= message;
  return errores as Partial<Record<Campo | "general", string>>;
}
