const POR_CONSULTA = 1000;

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
