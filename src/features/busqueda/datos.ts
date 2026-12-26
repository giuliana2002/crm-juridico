import type { SupabaseClient } from "@supabase/supabase-js";
import { buscarClientes } from "@/features/clientes/datos";
import { buscarDocumentos } from "@/features/documentos/datos";
import { ESTADOS, MATERIAS, type Estado, type Materia } from "@/features/expedientes/validacion";
import { terminosBusqueda } from "@/lib/busqueda";
import type { Database } from "@/lib/supabase/tipos";

type Supabase = SupabaseClient<Database>;
export type Resultado = { id: string; titulo: string; detalle: string };
export type Resultados = Record<"clientes" | "expedientes" | "documentos", Resultado[]>;

export const MINIMO_LETRAS = 2;
const POR_GRUPO = 5;

/** Busca a la vez en clientes, expedientes y documentos. */
export async function buscarTodo(supabase: Supabase, texto: string): Promise<Resultados> {
  if (texto.trim().length < MINIMO_LETRAS) {
    return { clientes: [], expedientes: [], documentos: [] };
  }
  const [{ clientes }, expedientes, { documentos }] = await Promise.all([
    buscarClientes(supabase, texto),
    buscarExpedientes(supabase, texto),
    buscarDocumentos(supabase, { texto }),
  ]);
  return {
    clientes: clientes.slice(0, POR_GRUPO).map(({ id, nombre, telefono, nif, email }) => ({
      id,
      titulo: nombre,
      detalle: telefono ?? nif ?? email ?? "Sin contacto",
    })),
    expedientes,
    documentos: documentos
      .slice(0, POR_GRUPO)
      .map(({ id, nombre, cliente, expediente }) => ({
        id,
        titulo: nombre,
        detalle: expediente ?? cliente,
      })),
  };
}

type Fila = {
  id: string;
  referencia: string;
  titulo: string;
  materia: Materia;
  estado: Estado;
  cliente: string;
};

async function buscarExpedientes(supabase: Supabase, texto: string): Promise<Resultado[]> {
  let consulta = supabase
    .from("expedientes_buscables")
    .select("id, referencia, titulo, materia, estado, cliente");
  for (const termino of terminosBusqueda(texto)) {
    consulta = consulta.ilike("busqueda", `%${termino.replace(/[\\%_]/g, "\\$&")}%`);
  }
  // «abierto» va antes que «cerrado» y «archivado», en el orden del tipo.
  const { data, error } = await consulta
    .order("estado")
    .order("actualizado_en", { ascending: false })
    .limit(POR_GRUPO)
    .overrideTypes<Fila[], { merge: false }>();
  if (error) throw new Error("No se han podido buscar los expedientes.", { cause: error });
  return data.map(({ id, referencia, titulo, materia, estado, cliente }) => ({
    id,
    titulo,
    detalle: `${MATERIAS[materia]} ${referencia}, ${cliente}${estado === "abierto" ? "" : `, ${ESTADOS[estado].toLowerCase()}`}`,
  }));
}
