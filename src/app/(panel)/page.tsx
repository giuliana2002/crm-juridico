import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { Cabecera } from "@/components/cabecera";
import { Lanzador } from "@/components/lanzador";
import { Pantalla } from "@/components/pantalla";
import { obtenerPerfil } from "@/features/acceso/perfil";
import { contarPendientes } from "@/features/accesos/datos";
import { CampoBusqueda } from "@/features/busqueda/campo";
import { Volver } from "@/features/navegacion/volver";
import { listarPlazos, type Plazo } from "@/features/plazos/datos";
import { BotonMarcar, fechaYHora } from "@/features/plazos/lista";
import { cuandoEs, diasHasta, estadoPlazo, formatearFecha, saludo } from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Inicio" };

const AVISOS = 3;

/** Lo más urgente, en una frase. Los plazos llegan ordenados por fecha. */
function resumen(plazos: Plazo[]): string {
  if (plazos.length === 0) return "No hay plazos pendientes.";
  const cuantos = (estado: string) =>
    plazos.filter(({ fecha }) => estadoPlazo(fecha) === estado).length;
  const vencidos = cuantos("vencido");
  if (vencidos > 0)
    return vencidos === 1 ? "Hay un plazo vencido." : `Hay ${vencidos} plazos vencidos.`;
  const paraHoy = cuantos("hoy");
  if (paraHoy > 0)
    return paraHoy === 1 ? "Hoy hay algo que hacer." : `Hoy hay ${paraHoy} cosas que hacer.`;
  const [{ fecha }] = plazos;
  return cuandoEs(fecha) === "Mañana"
    ? "Lo próximo es mañana."
    : `Lo próximo es el ${formatearFecha(fecha)}.`;
}

export default async function InicioPage() {
  const supabase = await crearClienteServidor();
  const perfil = await obtenerPerfil();
  const { plazos } = await listarPlazos(supabase);
  const esperando = perfil.papel === "administracion" ? await contarPendientes() : 0;
  const cercanos = plazos.filter(({ fecha }) => diasHasta(fecha) <= perfil.avisoDias);
  const [primero, ...siguientes] = cercanos.slice(0, AVISOS);

  return (
    <Pantalla>
      <main
        id="contenido"
        tabIndex={-1}
        className="noche flex min-h-dvh flex-col text-white outline-none"
      >
        <div className="border-b border-white/15 bg-black/20 px-5 py-3 md:px-8">
          <Cabecera oscura buscador={false} />
        </div>
        <Volver nombre="Inicio" />
        <div className="m-auto flex w-full max-w-7xl flex-col items-center gap-12 px-5 py-10 md:px-8 lg:flex-row">
          <div className="flex w-full min-w-0 flex-col gap-10 lg:flex-1">
            <div className="text-center">
              <h1 className="font-titulo text-2xl font-medium tracking-tight wrap-anywhere md:text-3xl">
                {saludo()}, {perfil.nombre.split(" ")[0]}.
              </h1>
              <p className="mt-1 text-lg text-suave">
                <span>{resumen(plazos)}</span>{" "}
                <a
                  href="#avisos"
                  className="rounded-sm text-white underline lg:hidden underline-offset-4 outline-offset-3 outline-sidebar-ring focus-visible:outline-3"
                >
                  Ver avisos
                </a>
              </p>
            </div>
            <div className="mx-auto w-full max-w-xl">
              <CampoBusqueda enCaja etiqueta="¿Quién ha llamado? ¿Qué necesitas?" />
            </div>
            <Lanzador
              administracion={perfil.papel === "administracion"}
              avisos={{
                "/plazos": {
                  cuantos: plazos.filter(({ fecha }) => diasHasta(fecha) <= 0).length,
                  que: "para hoy o vencidos",
                },
                "/accesos": { cuantos: esperando, que: "sin responder" },
              }}
            />
          </div>
          <aside
            id="avisos"
            aria-labelledby="titulo-avisos"
            className="hoja w-full max-w-md rounded-3xl p-4 text-foreground lg:w-84 lg:shrink-0"
          >
            <h2 id="titulo-avisos" className="px-2 font-titulo text-lg font-medium">
              Para revisar
            </h2>
            {!primero && esperando === 0 && (
              <p className="mt-1 px-2 text-muted-foreground">Ahora mismo no hay nada urgente.</p>
            )}
            {primero && (
              <ViewTransition key={primero.id} enter="pestana" exit="tarea-hecha" default="none">
                <section
                  aria-label="Lo más urgente"
                  className="aviso mt-3 rounded-2xl p-4 shadow-none!"
                >
                  <p
                    className={cn(
                      "text-sm font-semibold",
                      estadoPlazo(primero.fecha) === "vencido" && "text-destructive",
                    )}
                  >
                    {cuandoEs(primero.fecha)}, {fechaYHora(primero)}
                  </p>
                  <p className="leading-snug font-medium wrap-anywhere">{primero.titulo}</p>
                  <p className="text-sm text-muted-foreground wrap-anywhere">
                    {primero.expedientes.titulo}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      href={`/expedientes/${primero.expedientes.id}`}
                      aria-label={`Abrir: ${primero.expedientes.titulo}`}
                      className="oro flex h-11 items-center rounded-xl px-4 text-sm font-semibold outline-offset-3 focus-visible:outline-3"
                    >
                      Abrir
                    </Link>
                    <BotonMarcar id={primero.id} titulo={primero.titulo} hecho={false} pequeno />
                  </div>
                </section>
              </ViewTransition>
            )}
            <ul className="mt-2 divide-y divide-linea">
              {siguientes.map((plazo) => (
                <li key={plazo.id}>
                  <Link
                    href={`/expedientes/${plazo.expedientes.id}?parte=plazos`}
                    className="block rounded-lg px-2 py-2.5 hover:bg-marcado focus-visible:outline-3"
                  >
                    <span
                      className={cn(
                        "block text-sm font-semibold",
                        estadoPlazo(plazo.fecha) === "vencido" && "text-destructive",
                      )}
                    >
                      {cuandoEs(plazo.fecha)}
                    </span>
                    <span className="block leading-snug wrap-anywhere">{plazo.titulo}</span>
                  </Link>
                </li>
              ))}
              {esperando > 0 && (
                <li>
                  <Link
                    href="/accesos"
                    className="flex min-h-11 items-center justify-between gap-3 rounded-lg px-2 py-2.5 hover:bg-marcado focus-visible:outline-3"
                  >
                    {esperando === 1
                      ? "Una persona espera tu respuesta"
                      : `${esperando} personas esperan tu respuesta`}
                    <span className="text-sm font-semibold underline underline-offset-4">Ver</span>
                  </Link>
                </li>
              )}
              {cercanos.length > AVISOS && (
                <li>
                  <Link
                    href="/plazos"
                    className="flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold underline underline-offset-4 focus-visible:outline-3"
                  >
                    Ver los {cercanos.length} plazos cercanos
                  </Link>
                </li>
              )}
            </ul>
          </aside>
        </div>
      </main>
    </Pantalla>
  );
}
