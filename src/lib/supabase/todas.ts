/** Filas que entrega la base de datos como mucho en cada consulta. */
const POR_CONSULTA = 1000;

/**
 * Lee todas las filas aunque pasen de mil. La consulta tiene que ir ordenada por algo que no se
 * repita, como el `id`, para que ninguna fila se salte ni salga dos veces.
 */
export async function leerTodas<Fila, Fallo>(
  consultar: (
    desde: number,
    hasta: number,
  ) => PromiseLike<{ data: Fila[]; error: null } | { data: null; error: Fallo }>,
): Promise<{ data: Fila[]; error: null } | { data: null; error: Fallo }> {
  const filas: Fila[] = [];
  for (;;) {
    const { data, error } = await consultar(filas.length, filas.length + POR_CONSULTA - 1);
    if (data === null) return { data: null, error };
    filas.push(...data);
    if (data.length < POR_CONSULTA) return { data: filas, error: null };
  }
}
