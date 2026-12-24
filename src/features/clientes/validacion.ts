import { z } from "zod";
import { normalizarNif, validarNif } from "@/lib/nif";

const opcional = (maximo: number, mensaje: string) =>
  z
    .string()
    .trim()
    .max(maximo, mensaje)
    .transform((valor) => valor || null)
    .nullish()
    .transform((valor) => valor ?? null);

const fecha = z
  .union([z.literal(""), z.iso.date("La fecha no es correcta.")], "La fecha no es correcta.")
  .nullish()
  .transform((valor) => valor || null);

export const esquemaCliente = z.object({
  id: z.uuid(),
  tipo: z.enum(["fisica", "juridica"]).default("fisica"),
  estado: z.enum(["activo", "potencial", "inactivo"]).default("activo"),
  nombre: z.string().trim().min(1, "Escribe el nombre.").max(200, "El nombre es demasiado largo."),
  nif: z
    .string()
    .nullish()
    .transform((valor) => normalizarNif(valor ?? "") || null)
    .refine((nif) => nif === null || validarNif(nif), "El NIF no es correcto. Revisa la letra."),
  email: opcional(254, "El correo es demasiado largo.").refine(
    (correo) => correo === null || z.email().safeParse(correo).success,
    "El correo no es correcto.",
  ),
  telefono: opcional(40, "El teléfono es demasiado largo.").refine(
    (telefono) => telefono === null || (telefono.match(/\d/g)?.length ?? 0) >= 9,
    "El teléfono debe tener al menos 9 cifras.",
  ),
  direccion: opcional(300, "La dirección es demasiado larga."),
  notas: opcional(5000, "El texto es demasiado largo."),
  origen: opcional(200, "El texto es demasiado largo."),
  consentimiento_en: fecha,
  conflicto_revisado_en: fecha,
});

export type DatosCliente = z.input<typeof esquemaCliente>;
export type CampoCliente = keyof DatosCliente;
