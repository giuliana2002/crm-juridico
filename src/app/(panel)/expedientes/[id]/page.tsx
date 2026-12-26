import { Pencil, Phone } from "lucide-react";
import type { Metadata, Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, ViewTransition } from "react";
import { Cabecera } from "@/components/cabecera";
import { Pantalla } from "@/components/pantalla";
import { AvisoConflicto } from "@/features/clientes/aviso-conflicto";
import { buscarConflictos, type Conflictos } from "@/features/clientes/conflictos";
import { buscarDocumentos } from "@/features/documentos/datos";
import { Documentos } from "@/features/documentos/hojas";
import { cambiarFase } from "@/features/expedientes/acciones";
import { COLOR } from "@/features/expedientes/carpetas";
import {
  listarActuaciones,
  obtenerExpediente,
  type FichaExpediente,
} from "@/features/expedientes/datos";
import { FormularioActuacion } from "@/features/expedientes/formulario-actuacion";
import {
  ACTUACIONES,
  ESTADOS,
  FASES,
  MATERIAS,
  type Fase,
} from "@/features/expedientes/validacion";
import { ApuntarLlamada } from "@/features/llamadas/ventana";
import { Volver } from "@/features/navegacion/volver";
import { listarPlazos, type Plazo } from "@/features/plazos/datos";
import { FormularioPlazo } from "@/features/plazos/formulario-plazo";
import { Anadir, fechaYHora, PlazosHechos, PlazosPendientes } from "@/features/plazos/lista";
import { cuandoEs, formatearFecha, hoy } from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { cn } from "@/lib/utils";

const leer = cache(async (id: string) => obtenerExpediente(await crearClienteServidor(), id));

export async function generateMetadata({
  params,
}: PageProps<"/expedientes/[id]">): Promise<Metadata> {
  const expediente = await leer((await params).id);
  return { title: expediente?.titulo ?? "Expediente" };
}

const partes = {
  resumen: "Resumen",
  plazos: "Plazos",
  documentos: "Documentos",
  actividad: "Actividad",
};
type Parte = keyof typeof partes;

export default async function ExpedientePage({
  params,
  searchParams,
}: PageProps<"/expedientes/[id]">) {
  const expediente = await leer((await params).id);
  if (!expediente) notFound();
  const { parte: pedida, editar } = await searchParams;
  const parte: Parte =
    typeof pedida === "string" && Object.hasOwn(partes, pedida) ? (pedida as Parte) : "resumen";
  const supabase = await crearClienteServidor();
  const { clientes: cliente } = expediente;
  const [actividad, { documentos, total }, pendientes, hechos, conflictos] = await Promise.all([
    listarActuaciones(supabase, expediente.id),
    buscarDocumentos(supabase, { expedienteId: expediente.id }),
    listarPlazos(supabase, { expedienteId: expediente.id }),
    listarPlazos(supabase, { expedienteId: expediente.id, hechos: true, limite: 50 }),
    buscarConflictos(supabase, {
      clienteId: cliente.id,
      cliente: cliente.nombre,
      contrario: expediente.contrario,
    }),
  ]);
  const proximo = pendientes.plazos.at(0);

  return (
    <Pantalla>
      <main id="contenido" tabIndex={-1} className="noche min-h-dvh pt-7 text-white outline-none">
        <div className="mx-auto max-w-7xl px-2 md:px-8">
          <div className="px-3 md:px-4">
            <Cabecera oscura />
            <div className="mt-5">
              <Volver
                nombre={expediente.titulo}
                pestana={partes[parte]}
                padre={{ href: "/expedientes", nombre: "Expedientes" }}
                oscura
              />
            </div>
          </div>
          <ViewTransition name={`carpeta-${expediente.id}`} share="carpeta-abierta" default="none">
            <div className={cn("mt-4", COLOR[expediente.materia])}>
              <p className="carpeta-pestana ml-4 w-fit rounded-t-[1.125rem] px-6 py-3 font-medium md:ml-10">
                {MATERIAS[expediente.materia]} {expediente.referencia}
              </p>
              <div className="carpeta-cuerpo rounded-t-[1.75rem] px-3 pt-7 md:px-9 md:pt-10">
                <header className="flex flex-wrap items-end justify-between gap-6 px-2 md:px-4">
                  <div className="min-w-0 flex-[1_1_26rem]">
                    <h1 className="font-titulo text-4xl leading-tight font-medium tracking-tight wrap-anywhere md:text-6xl">
                      {expediente.titulo}
                    </h1>
                    <p className="mt-3 text-lg">
                      Cliente:{" "}
                      <Link
                        href={`/clientes/${cliente.id}`}
                        className="font-semibold underline underline-offset-4"
                      >
                        {cliente.nombre}
                      </Link>
                      . {ESTADOS[expediente.estado]}
                      {expediente.estado === "abierto" ? "" : ". Se abrió"} el{" "}
                      {formatearFecha(expediente.abierto_en)}.
                    </p>
                    {proximo && (
                      <p className="mt-2 text-lg wrap-anywhere">
                        <span className="font-semibold text-[#f7dc8c]">
                          {cuandoEs(proximo.fecha)}:
                        </span>{" "}
                        {proximo.titulo} ({fechaYHora(proximo)})
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {cliente.telefono && (
                      <a
                        href={`tel:${cliente.telefono.replace(/[^\d+]/g, "")}`}
                        aria-label={`Llamar al ${cliente.telefono}`}
                        className="flex h-13 items-center gap-2.5 rounded-2xl bg-white/20 px-5 text-lg font-medium outline-offset-3 outline-sidebar-ring hover:bg-white/30 focus-visible:outline-3"
                      >
                        <Phone aria-hidden className="size-5" />
                        {cliente.telefono}
                      </a>
                    )}
                    <ApuntarLlamada
                      expedientes={{ [expediente.id]: expediente.titulo }}
                      className="flex h-13 items-center gap-2.5 rounded-2xl bg-white/20 px-5 text-lg font-medium outline-offset-3 outline-sidebar-ring hover:bg-white/30 focus-visible:outline-3"
                    />
                    <Link
                      href={`/expedientes/${expediente.id}/editar`}
                      className="flex h-13 items-center gap-2.5 rounded-2xl bg-white px-5 text-lg font-medium text-foreground outline-offset-3 outline-sidebar-ring focus-visible:outline-3"
                    >
                      <Pencil aria-hidden className="size-5" />
                      Editar
                    </Link>
                  </div>
                </header>

                <Fases id={expediente.id} actual={expediente.fase} />

                <nav
                  aria-label="Partes de la carpeta"
                  className="deslizante relative flex gap-1 overflow-x-auto pt-1 sm:mx-2 sm:gap-1.5 md:mx-4"
                >
                  {Object.entries(partes).map(([valor, nombre]) => (
                    <Link
                      key={valor}
                      href={
                        `/expedientes/${expediente.id}${valor === "resumen" ? "" : `?parte=${valor}`}` as Route
                      }
                      scroll={false}
                      aria-current={valor === parte ? "page" : undefined}
                      className={cn(
                        "relative flex h-13 flex-auto items-center justify-center gap-2 rounded-t-2xl px-2 text-sm -outline-offset-3 outline-sidebar-ring focus-visible:outline-3 sm:flex-none sm:px-3 sm:text-lg md:px-6",
                        valor === parte
                          ? "deslizante-activa font-semibold text-foreground"
                          : "bg-white/15 hover:bg-white/25",
                      )}
                    >
                      {nombre}
                      {valor !== "resumen" && (
                        <span className="text-base max-sm:hidden">
                          {
                            {
                              plazos: pendientes.total,
                              documentos: total,
                              actividad: actividad.length,
                            }[valor]
                          }
                        </span>
                      )}
                    </Link>
                  ))}
                </nav>
                <div className="min-h-[60vh] rounded-t-[0.875rem] bg-linear-to-b from-white to-[#f3f6fd] px-4 pt-7 pb-36 text-foreground md:px-11 md:pt-11">
                  <ViewTransition key={parte} enter="pestana" exit="pestana" default="none">
                    <div>
                      {parte === "resumen" && (
                        <Resumen
                          expediente={expediente}
                          ultima={actividad.at(0)}
                          conflictos={conflictos}
                        />
                      )}
                      {parte === "plazos" && (
                        <Plazos
                          expedienteId={expediente.id}
                          pendientes={pendientes.plazos}
                          hechos={hechos.plazos}
                          editando={pendientes.plazos.find(({ id }) => id === editar)}
                        />
                      )}
                      {parte === "documentos" && (
                        <Documentos
                          documentos={documentos}
                          total={total}
                          clienteId={cliente.id}
                          expedienteId={expediente.id}
                        />
                      )}
                      {parte === "actividad" && (
                        <Actividad expedienteId={expediente.id} actividad={actividad} />
                      )}
                    </div>
                  </ViewTransition>
                </div>
              </div>
            </div>
          </ViewTransition>
        </div>
      </main>
    </Pantalla>
  );
}

function Fases({ id, actual }: { id: string; actual: Fase }) {
  const claves = Object.keys(FASES) as Fase[];
  const posicion = claves.indexOf(actual);

  return (
    <form aria-label="En qué punto está" className="mt-8 mb-9 px-2 md:px-4">
      <ol className="flex gap-1.5">
        {claves.map((fase, indice) => (
          <li key={fase} className="min-w-0 flex-auto sm:flex-1">
            <button
              type="submit"
              formAction={cambiarFase.bind(null, id, fase)}
              disabled={fase === actual}
              aria-current={fase === actual ? "step" : undefined}
              className={cn(
                "w-full border-t-7 transition-colors duration-500 pt-3 pb-2 text-left font-titulo leading-tight outline-offset-3 outline-sidebar-ring focus-visible:outline-3 enabled:hover:bg-white/10",
                indice <= posicion ? "border-[#f0cf70]" : "border-white/30",
                fase === actual
                  ? "text-sm font-semibold sm:text-2xl"
                  : "text-xs font-medium max-sm:truncate sm:text-lg",
              )}
            >
              {FASES[fase]}
            </button>
          </li>
        ))}
      </ol>
      <p className="mt-1 text-sm">Pulsa otra fase cuando el asunto avance.</p>
    </form>
  );
}

type Actuaciones = Awaited<ReturnType<typeof listarActuaciones>>;

function Resumen({
  expediente,
  ultima,
  conflictos,
}: {
  expediente: FichaExpediente;
  ultima?: Actuaciones[number];
  conflictos: Conflictos;
}) {
  const datos = [
    ["Procedimiento", expediente.procedimiento],
    ["Pedimos", expediente.pretension],
    ["Contrario", expediente.contrario],
    ["Juzgado", expediente.juzgado],
    ["Autos", expediente.autos],
    ["NIG", expediente.nig],
    ["Honorarios", expediente.honorarios],
  ];

  return (
    <div className="grid gap-10 lg:grid-cols-[2fr_1fr] lg:gap-16">
      <div className="min-w-0">
        <div className="mb-7 empty:hidden">
          <AvisoConflicto conflictos={conflictos} />
        </div>
        <section className="aviso rounded-[1.625rem] p-6">
          <h2 className="font-titulo text-2xl font-medium">Lo último</h2>
          <p className="mt-2 line-clamp-6 text-xl leading-relaxed whitespace-pre-line wrap-anywhere">
            {ultima?.texto ?? "Todavía no hay nada apuntado."}
          </p>
          {ultima && <p className="mt-2 text-muted-foreground">{formatearFecha(ultima.fecha)}</p>}
        </section>
        <h2 className="mt-9 font-titulo text-2xl font-medium">De qué va</h2>
        <p className="mt-3 max-w-prose text-xl leading-relaxed whitespace-pre-line wrap-anywhere">
          {expediente.descripcion ?? "Sin explicar todavía. Añádelo con «Editar»."}
        </p>
      </div>
      <div className="min-w-0">
        <h2 className="font-titulo text-2xl font-medium">Datos del asunto</h2>
        <dl className="mt-4">
          {datos.map(([nombre, valor]) => (
            <div key={nombre} className="flex gap-4 border-t border-[#d5dce6] py-3">
              <dt className="w-28 shrink-0 text-muted-foreground">{nombre}</dt>
              <dd className="min-w-0 wrap-anywhere">{valor ?? "Sin apuntar"}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

function Plazos({
  expedienteId,
  pendientes,
  hechos,
  editando,
}: {
  expedienteId: string;
  pendientes: Plazo[];
  hechos: Plazo[];
  editando?: Plazo;
}) {
  return (
    <div className="max-w-4xl">
      {editando ? (
        <>
          <h2 className="mb-4 font-titulo text-2xl font-medium">Cambiar el plazo</h2>
          <FormularioPlazo
            key={editando.id}
            id={editando.id}
            expedienteId={expedienteId}
            plazo={editando}
          />
          <Link
            href={`/expedientes/${expedienteId}?parte=plazos`}
            scroll={false}
            className="mt-3 inline-flex min-h-11 items-center underline underline-offset-4"
          >
            Dejarlo como estaba
          </Link>
        </>
      ) : (
        <Anadir>
          <FormularioPlazo id={crypto.randomUUID()} expedienteId={expedienteId} />
        </Anadir>
      )}
      {pendientes.length === 0 && (
        <p className="mt-9 text-lg text-muted-foreground">No hay plazos pendientes.</p>
      )}
      <PlazosPendientes plazos={pendientes} />
      <PlazosHechos plazos={hechos} />
    </div>
  );
}

function Actividad({ expedienteId, actividad }: { expedienteId: string; actividad: Actuaciones }) {
  return (
    <div className="max-w-3xl">
      <FormularioActuacion id={crypto.randomUUID()} expedienteId={expedienteId} hoy={hoy()} />
      <h2 className="mt-10 font-titulo text-2xl font-medium">Todo lo que ha pasado</h2>
      {actividad.length === 0 && <p className="mt-3 text-lg">Todavía no hay nada apuntado.</p>}
      <ol className="mt-5 ml-2 border-l-3 border-[#7f9fe6]">
        {actividad.map(({ id, tipo, texto, fecha, perfiles }) => (
          <li
            key={id}
            className="relative pb-7 pl-7 before:absolute before:top-1.5 before:-left-[0.5625rem] before:size-3.75 before:rounded-full before:bg-foreground"
          >
            <p className="text-muted-foreground">
              {formatearFecha(fecha)},{" "}
              {tipo === "fase" ? "cambio de fase" : ACTUACIONES[tipo].toLowerCase()}
              {perfiles && `, ${perfiles.nombre}`}
            </p>
            <p className="mt-1 text-lg whitespace-pre-line wrap-anywhere">{texto}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
