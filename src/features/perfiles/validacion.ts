import { z } from "zod";
import { HORARIOS } from "@/features/accesos/validacion";
import { hoy } from "@/lib/fechas";
import { normalizarNif, validarNif } from "@/lib/nif";
import { claves, fechaOpcional, opcional } from "@/lib/validacion";
import { PRESENCIAS } from "./presencia";

const LARGO = "El texto es demasiado largo.";

const nombre = z
  .string()
  .trim()
  .min(1, "Escribe tu nombre.")
  .max(200, "El nombre es demasiado largo.");
const telefono = opcional(40, "El teléfono es demasiado largo.").refine(
  (valor) => valor === null || (valor.match(/\d/g)?.length ?? 0) >= 9,
  "El teléfono debe tener al menos 9 cifras.",
);

export const esquemaPerfil = z
  .object({
    nombre,
    telefono,
    colegiacion: opcional(80, LARGO),
    especialidad: opcional(100, LARGO),
    presentacion: opcional(200, LARGO),
    presencia: z.enum(claves(PRESENCIAS)),
    vuelta_en: fechaOpcional,
    suplente_id: z
      .union([z.literal(""), z.uuid()])
      .nullish()
      .transform((valor) => valor || null),
  })
  .refine(({ presencia, vuelta_en }) => presencia !== "vacaciones" || vuelta_en, {
    path: ["vuelta_en"],
    message: "Pon qué día vuelves.",
  })
  .refine(
    ({ presencia, vuelta_en }) => presencia !== "vacaciones" || !vuelta_en || vuelta_en > hoy(),
    { path: ["vuelta_en"], message: "Pon un día a partir de mañana." },
  )
  .transform((perfil) =>
    perfil.presencia === "vacaciones" ? perfil : { ...perfil, vuelta_en: null, suplente_id: null },
  );

export const esquemaFicha = z.object({
  nombre,
  nif: z
    .string()
    .nullish()
    .transform((valor) => normalizarNif(valor ?? "") || null)
    .refine((valor) => valor === null || validarNif(valor), "Revisa el número y la letra."),
  nacido_en: fechaOpcional.refine(
    (fecha) => fecha === null || (fecha >= "1900-01-01" && fecha <= hoy()),
    "Revisa la fecha.",
  ),
  telefono,
  email: opcional(254, "El correo es demasiado largo.").refine(
    (valor) => valor === null || z.email().safeParse(valor).success,
    "Revisa el correo.",
  ),
  direccion: opcional(300, LARGO),
  contacto: opcional(200, LARGO),
  horario: z
    .enum(claves(HORARIOS))
    .nullish()
    .transform((valor) => valor ?? null),
});
