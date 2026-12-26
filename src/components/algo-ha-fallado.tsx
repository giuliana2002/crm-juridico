"use client";

/** Lo que se ve cuando una pantalla no se puede enseñar. */
export function AlgoHaFallado() {
  return (
    <main className="claro grid min-h-dvh place-content-center gap-3 px-6">
      <h1 className="font-titulo text-4xl font-medium tracking-tight">Algo no ha ido bien</h1>
      <p className="max-w-prose text-lg text-muted-foreground">
        No hemos podido terminar lo que has pedido. Lo que ya estaba guardado sigue en su sitio.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <button
          type="button"
          // Recargar trae los datos de nuevo y, si la sesión se acabó, lleva a entrar.
          onClick={() => window.location.reload()}
          className="tinta h-13 rounded-2xl px-5 text-lg font-medium outline-offset-3 focus-visible:outline-3"
        >
          Volver a probar
        </button>
        {/* Un enlace normal: hace falta cargar la página entera para salir del fallo. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a
          href="/"
          className="flex min-h-11 items-center px-3 text-lg underline underline-offset-4"
        >
          Ir a Inicio
        </a>
      </div>
    </main>
  );
}
