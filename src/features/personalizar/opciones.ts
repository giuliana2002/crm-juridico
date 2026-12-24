import type { Database } from "@/lib/supabase/tipos";

type Enums = Database["public"]["Enums"];
export type Fondo = Enums["fondo"];
export type Orden = Enums["orden_carpetas"];
export type Letra = Enums["tamano_letra"];
export type Canal = Enums["canal_aviso"];

/** Sus colores están en `globals.css`, en `data-fondo`. */
export const FONDOS: Record<Fondo, string> = {
  noche: "Noche",
  bosque: "Bosque",
  vino: "Vino",
  grafito: "Grafito",
};

export const ORDENES: Record<Orden, string> = {
  movimiento: "Lo último que se movió",
  plazo: "Por plazo",
  materia: "Por materia",
};

export const AVISOS = { 1: "1 día antes", 3: "3 días antes", 7: "7 días antes" };

export const LETRAS: Record<Letra, string> = {
  normal: "Normal",
  grande: "Grande",
  enorme: "Muy grande",
};

export const CANALES: Record<Canal, string> = {
  correo: "Correo",
  llamada: "Llamada",
  ambos: "Las dos cosas",
};

export const SALUDO = "Estamos contigo. Aquí verás cómo va tu asunto.";
