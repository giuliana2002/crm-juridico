import { z } from "zod";

export const HORARIOS = {
  manana: "Por la mañana",
  tarde: "Por la tarde",
  cualquiera: "Me da igual",
};
export type Horario = keyof typeof HORARIOS;

export const PAPELES = {
  administracion: "Administración",
  abogado: "Abogacía",
  cliente: "Cliente",
};

const nombre = z
  .string("Escribe tu nombre.")
  .trim()
  .min(1, "Escribe tu nombre.")
  .max(200, "El nombre es demasiado largo.");
const correo = z.email("Revisa el correo.").max(254, "Revisa el correo.");
const permiso = z.literal("si", "Marca la casilla para poder enviarla.");

export const esquemaSolicitudCliente = z.object({
  nombre,
  motivo: z
    .string("Cuéntanos qué ha pasado.")
    .trim()
    .min(1, "Cuéntanos qué ha pasado, aunque sea en una frase.")
    .max(1000, "Resúmelo un poco más."),
  telefono: z
    .string("Escribe un teléfono.")
    .trim()
    .max(40, "Revisa el teléfono.")
    .regex(/^\+?[\d\s().-]*$/, "Revisa el teléfono.")
    .refine((valor) => valor.replace(/\D/g, "").length >= 9, "Escribe un teléfono completo."),
  horario: z.enum(Object.keys(HORARIOS) as [Horario, ...Horario[]], "Elige cuándo te llamamos."),
  permiso,
});

export const esquemaSolicitudAbogado = z.object({
  nombre,
  correo,
  colegiacion: z
    .string("Escribe tu número de colegiación.")
    .trim()
    .min(1, "Escribe tu número de colegiación.")
    .max(40, "Revisa el número."),
  permiso,
});

export const esquemaCuenta = z.object({
  codigo: z.string().max(40),
  nombre,
  correo,
  contrasena: z
    .string("Escribe una contraseña.")
    .min(12, "Pon doce caracteres o más.")
    .max(72, "Como mucho, 72 caracteres."),
});

export type EstadoInvitacion = "usada" | "anulada" | "caducada" | "vigente";

export function estadoInvitacion(
  invitacion: { usada_en: string | null; anulada_en: string | null; caduca_en: string },
  ahora = new Date(),
): EstadoInvitacion {
  if (invitacion.usada_en) return "usada";
  if (invitacion.anulada_en) return "anulada";
  return new Date(invitacion.caduca_en) <= ahora ? "caducada" : "vigente";
}
