import type { SupabaseClient } from "@supabase/supabase-js";
import type { ResumenExpediente } from "@/features/expedientes/datos";
import type { Database } from "@/lib/supabase/tipos";

type Pendiente = Pick<
  Database["public"]["Tables"]["plazos"]["Row"],
  "expediente_id" | "tipo" | "titulo" | "fecha" | "hora"
>;
export type AsuntoLlamada = Pick<ResumenExpediente, "id" | "titulo" | "fase" | "ultima"> & {
  /** Lo más urgente, sin contar los papeles. */
  vence: Pendiente | null;
  papeles: string[];
};

/** Asuntos abiertos para contestar a una llamada, con lo más urgente primero. */
export function resumirAsuntos(
  expedientes: Pick<ResumenExpediente, "id" | "titulo" | "fase" | "estado" | "ultima">[],
  pendientes: Pendiente[],
): AsuntoLlamada[] {
  return expedientes
    .filter(({ estado }) => estado === "abierto")
    .map(({ id, titulo, fase, ultima }) => {
      const suyos = pendientes
        .filter(({ expediente_id }) => expediente_id === id)
        .sort((a, b) => cuando(a).localeCompare(cuando(b)));
      return {
        id,
        titulo,
        fase,
        ultima,
        vence: suyos.find(({ tipo }) => tipo !== "papel") ?? null,
        papeles: suyos.filter(({ tipo }) => tipo === "papel").map((papel) => papel.titulo),
      };
    })
    .sort((a, b) => orden(a).localeCompare(orden(b)));
}

// Sin hora va al final del día; sin plazo, al final de todo.
const cuando = ({ fecha, hora }: Pendiente) => `${fecha} ${hora ?? "24"}`;
const orden = ({ vence }: AsuntoLlamada) => (vence ? cuando(vence) : "9999");

export async function resumenLlamada(
  supabase: SupabaseClient<Database>,
  expedientes: ResumenExpediente[],
): Promise<AsuntoLlamada[]> {
  const abiertos = expedientes.filter(({ estado }) => estado === "abierto").map(({ id }) => id);
  if (abiertos.length === 0) return [];
  const { data, error } = await supabase
    .from("plazos")
    .select("expediente_id, tipo, titulo, fecha, hora")
    .in("expediente_id", abiertos)
    .eq("hecho", false)
    .order("fecha");
  if (error) throw new Error("No se ha podido preparar el resumen.", { cause: error });
  return resumirAsuntos(expedientes, data);
}
