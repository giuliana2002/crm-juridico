import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { Cabecera } from "@/components/cabecera";
import { Pantalla } from "@/components/pantalla";
import { obtenerPerfil } from "@/features/acceso/perfil";
import { contarPendientes } from "@/features/accesos/datos";
import { CampoBusqueda } from "@/features/busqueda/campo";
import { Mesa } from "@/features/expedientes/carpetas";
import { listarExpedientes } from "@/features/expedientes/datos";
import { Volver } from "@/features/navegacion/volver";
import { listarPlazos, type Plazo } from "@/features/plazos/datos";
import { DiezDias } from "@/features/plazos/diez-dias";
import { BotonMarcar, fechaYHora } from "@/features/plazos/lista";
import {
  cuandoEs,
  diasHasta,
  estadoPlazo,
  formatearFecha,
  hoy,
  saludo,
  sumarDias,
} from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export const metadata: Metadata = { title: "Inicio" };

const EN_LA_MESA = 5;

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
  const [{ expedientes }, { plazos }] = await Promise.all([
    listarExpedientes(supabase, { estado: "abierto", orden: perfil.orden }),
    listarPlazos(supabase),
  ]);
  const esperando = perfil.papel === "administracion" ? await contarPendientes() : 0;
  const primero = plazos.slice(0, 1).find(({ fecha }) => diasHasta(fecha) <= perfil.avisoDias);
  const dia = hoy();

  return (
    <Pantalla>
      <main id="contenido" tabIndex={-1} className="flex min-h-dvh flex-wrap outline-none">
        <div className="flex min-w-0 flex-[1_1_26rem] flex-col gap-10 px-5 pt-7 pb-14 md:px-12">
          <Cabecera buscador={false} />
          <Volver nombre="Inicio" />
          <h1 className="mt-2 font-titulo text-4xl leading-tight font-medium tracking-tight text-balance wrap-anywhere md:text-5xl">
            {saludo()}, {perfil.nombre.split(" ")[0]}.{" "}
            <span className="block">{resumen(plazos)}</span>
          </h1>
          {primero && (
            <ViewTransition key={primero.id} enter="pestana" exit="tarea-hecha" default="none">
              <section aria-label="Lo más urgente" className="aviso rounded-[1.625rem] p-5 md:p-6">
                <p className="font-semibold">
                  {cuandoEs(primero.fecha)}, {fechaYHora(primero)}
                </p>
                <p className="mt-1 font-titulo text-2xl leading-tight font-medium wrap-anywhere">
                  {primero.titulo}
                </p>
                <p className="mt-1 wrap-anywhere">{primero.expedientes.titulo}</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link
                    href={`/expedientes/${primero.expedientes.id}`}
                    className="oro flex h-12 items-center rounded-[0.875rem] px-5 font-semibold outline-offset-3 focus-visible:outline-3"
                  >
                    Abrir su carpeta
                  </Link>
                  <BotonMarcar id={primero.id} titulo={primero.titulo} hecho={false} />
                </div>
              </section>
            </ViewTransition>
          )}
          {esperando > 0 && (
            <Link
              href="/accesos"
              className="hoja -mt-4 flex items-center justify-between gap-4 rounded-2xl px-5 py-4 text-lg outline-offset-3 focus-visible:outline-3"
            >
              {esperando === 1
                ? "Una persona espera tu respuesta"
                : `${esperando} personas esperan tu respuesta`}
              <span className="font-semibold underline underline-offset-4">Ver</span>
            </Link>
          )}
          <CampoBusqueda etiqueta="¿Quién ha llamado? ¿Qué necesitas?" />
          <DiezDias
            dias={Array.from({ length: 10 }, (_, indice) => sumarDias(dia, indice))}
            plazos={plazos}
          />
        </div>
        <section
          aria-labelledby="mesa"
          className="noche min-w-0 flex-[1.18_1_32rem] px-4 pt-8 pb-36 text-white max-md:basis-full md:px-12"
        >
          <div className="mb-5 flex items-baseline justify-between gap-4">
            <h2 id="mesa" className="font-titulo text-2xl font-medium">
              Sobre la mesa
            </h2>
            <Link
              href="/expedientes"
              className="rounded-sm underline underline-offset-4 outline-offset-3 outline-sidebar-ring focus-visible:outline-3"
            >
              Ver todos
            </Link>
          </div>
          {expedientes.length > 0 ? (
            <Mesa expedientes={expedientes.slice(0, EN_LA_MESA)} />
          ) : (
            <p className="text-lg">
              Aquí aparecerán los últimos expedientes con movimiento.{" "}
              <Link href="/expedientes/nuevo" className="underline underline-offset-4">
                Crear un expediente
              </Link>
            </p>
          )}
        </section>
      </main>
    </Pantalla>
  );
}
