import type { SupabaseClient } from "@supabase/supabase-js";
import { normalizarBusqueda } from "@/lib/busqueda";
import type { Database } from "@/lib/supabase/tipos";
import { leerTodas } from "@/lib/supabase/todas";

export type Conflictos = {
  /** La parte contraria es cliente del despacho. */
  clientes: { id: string; nombre: string }[];
  /** El cliente es la parte contraria en un asunto de otro. */
  expedientes: { id: string; titulo: string }[];
};

const NO_DISTINGUEN = new Set(
  "sl sa slu sau sll slp sc cb de del la las el los y e en don dona".split(" "),
);

/** Palabras que distinguen un nombre: sin tildes, sin «SL» y sin artículos. */
function palabras(nombre: string): string[] {
  const todas = normalizarBusqueda(nombre)
    .replace(/\./g, "")
    .split(/[^\p{L}\p{N}]+/u)
    .filter((palabra) => palabra.length > 1 && !NO_DISTINGUEN.has(palabra));
  return [...new Set(todas)];
}

/** «Elena Prieto» y «PRIETO SANZ, Elena» pueden ser la misma persona; «Elena» sola, no basta. */
export function puedenSerLosMismos(uno: string, otro: string): boolean {
  const [corto, largo] = [palabras(uno), palabras(otro)].sort((a, b) => a.length - b.length);
  if (corto.length === 0 || !corto.every((palabra) => largo.includes(palabra))) return false;
  return corto.length > 1 || largo.length === 1;
}

/** Busca al cliente entre las partes contrarias, y a la parte contraria entre los clientes. */
export async function buscarConflictos(
  supabase: SupabaseClient<Database>,
  {
    clienteId,
    cliente,
    contrario,
  }: {
    clienteId?: string;
    cliente?: string | null;
    contrario?: string | null;
  },
): Promise<Conflictos> {
  // La base de datos trae los que comparten alguna palabra; aquí se comparan enteros.
  const alguna = (nombre: string) =>
    palabras(nombre)
      .slice(0, 12)
      .map((palabra) => `busqueda.ilike.*${palabra}*`)
      .join(",");
  const enExpedientes = alguna(cliente ?? "");
  const enClientes = alguna(contrario ?? "");

  const [expedientes, clientes] = await Promise.all([
    enExpedientes
      ? leerTodas((desde, hasta) =>
          supabase
            .from("expedientes")
            .select("id, titulo, contrario, cliente_id")
            .not("contrario", "is", null)
            .or(enExpedientes)
            .order("id")
            .range(desde, hasta),
        )
      : { data: [], error: null },
    enClientes
      ? leerTodas((desde, hasta) =>
          supabase
            .from("clientes")
            .select("id, nombre")
            .or(enClientes)
            .order("id")
            .range(desde, hasta),
        )
      : { data: [], error: null },
  ]);
  if (expedientes.error || clientes.error) {
    throw new Error("No se ha podido buscar si hay conflicto de intereses.", {
      cause: expedientes.error ?? clientes.error,
    });
  }

  return {
    clientes: clientes.data.filter(({ nombre }) => puedenSerLosMismos(nombre, contrario!)),
    expedientes: expedientes.data
      .filter((asunto) => asunto.cliente_id !== clienteId)
      .filter((asunto) => puedenSerLosMismos(asunto.contrario!, cliente!))
      .map(({ id, titulo }) => ({ id, titulo })),
  };
}
