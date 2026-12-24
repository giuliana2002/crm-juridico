import { z } from "zod";
import { claves, opcional } from "@/lib/validacion";
import { CANALES, FONDOS, LETRAS, ORDENES } from "./opciones";

const fondo = z.enum(claves(FONDOS));

export const esquemaEspacio = z.object({
  fondo,
  orden: z.enum(claves(ORDENES)),
  aviso_dias: z.coerce.number().pipe(z.literal([1, 3, 7])),
});

export const esquemaDespacho = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, "Escribe el nombre del despacho.")
    .max(120, "El nombre es demasiado largo."),
  saludo: opcional(200, "El saludo es demasiado largo."),
  color: fondo,
});

export const esquemaManera = z.object({
  trato: opcional(80, "Es demasiado largo."),
  letra: z.enum(claves(LETRAS)),
  // «El del despacho» llega vacío.
  fondo: z.union([z.literal(""), fondo]).transform((valor) => valor || null),
  avisar_por: z
    .enum(claves(CANALES))
    .nullish()
    .transform((valor) => valor ?? null),
});
