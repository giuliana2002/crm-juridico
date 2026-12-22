/** Título de una sección y, mientras no haya datos, qué aparecerá en ella. */
export function Pagina({ titulo, vacio }: { titulo: string; vacio: string }) {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">{titulo}</h1>
      <p className="mt-3 max-w-prose text-muted-foreground">{vacio}</p>
    </>
  );
}
