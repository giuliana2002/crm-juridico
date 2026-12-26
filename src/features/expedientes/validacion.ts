import { z } from "zod";
import { opcional } from "@/lib/validacion";

export const MATERIAS = {
  laboral: "Laboral",
  familia: "Familia",
  civil: "Civil",
  penal: "Penal",
  administrativo: "Administrativo",
  otra: "Otra materia",
} as const;
export type Materia = keyof typeof MATERIAS;

export const FASES = {
  estudio: "Estudio",
  reclamacion: "Reclamación",
  demanda: "Demanda",
  juicio: "Juicio",
  sentencia: "Sentencia",
} as const;
export type Fase = keyof typeof FASES;

export const ESTADOS = { abierto: "Abierto", cerrado: "Cerrado", archivado: "Archivado" } as const;
export type Estado = keyof typeof ESTADOS;

/** Lo que se puede apuntar a mano; los cambios de fase los apunta la base de datos. */
export const ACTUACIONES = {
  llamada: "Llamada",
  correo: "Correo",
  reunion: "Reunión",
  escrito: "Escrito",
  nota: "Nota",
} as const;

function claves<T extends string>(opciones: Record<T, string>) {
  return Object.keys(opciones) as [T, ...T[]];
}

const LARGO = "El texto es demasiado largo.";
const fechaObligatoria = z.iso
  .date("Pon una fecha correcta.")
  .refine((fecha) => fecha >= "1950-01-01" && fecha <= "2100-12-31", "Revisa el año.");

export const esquemaExpediente = z.object({
  id: z.uuid(),
  cliente_id: z.uuid("Elige un cliente."),
  titulo: z.string().trim().min(1, "Escribe el asunto.").max(200, "El asunto es demasiado largo."),
  materia: z.enum(claves(MATERIAS), "Elige la materia."),
  fase: z.enum(claves(FASES)).default("estudio"),
  estado: z.enum(claves(ESTADOS)).default("abierto"),
  abierto_en: fechaObligatoria,
  descripcion: opcional(5000, LARGO),
  pretension: opcional(300, LARGO),
  contrario: opcional(200, LARGO),
  procedimiento: opcional(200, LARGO),
  juzgado: opcional(200, LARGO),
  autos: opcional(50, LARGO),
  nig: opcional(50, LARGO),
  honorarios: opcional(200, LARGO),
});
export type DatosExpediente = z.input<typeof esquemaExpediente>;
export type ErroresExpediente = Partial<Record<keyof DatosExpediente | "general", string>>;

export const esquemaActuacion = z.object({
  id: z.uuid(),
  expediente_id: z.uuid(),
  tipo: z.enum(claves(ACTUACIONES)),
  texto: z.string().trim().min(1, "Escribe qué ha pasado.").max(5000, LARGO),
  fecha: fechaObligatoria,
});
export type DatosActuacion = z.input<typeof esquemaActuacion>;
export type ErroresActuacion = Partial<Record<keyof DatosActuacion | "general", string>>;
