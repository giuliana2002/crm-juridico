import { Pencil } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { cuandoEs, estadoPlazo, formatearFecha, type EstadoPlazo } from "@/lib/fechas";
import { cn } from "@/lib/utils";
import { marcar } from "./acciones";
import { BotonHecho } from "./boton-hecho";
import type { Plazo } from "./datos";
import { TIPOS } from "./validacion";

const GRUPOS: Record<EstadoPlazo, string> = {
  vencido: "Vencidos",
  hoy: "Hoy",
  proximo: "Próximos siete días",
  futuro: "Más adelante",
};

export function fechaYHora({ fecha, hora }: Pick<Plazo, "fecha" | "hora">) {
  return formatearFecha(fecha) + (hora ? `, ${hora.slice(0, 5)}` : "");
}

/** Pendientes por urgencia. Con `conExpediente` dice a qué carpeta pertenece cada uno. */
export function PlazosPendientes({
  plazos,
  conExpediente = false,
}: {
  plazos: Plazo[];
  conExpediente?: boolean;
}) {
  const ahora = new Date();
  return (Object.keys(GRUPOS) as EstadoPlazo[]).map((grupo) => {
    const suyos = plazos.filter(({ fecha }) => estadoPlazo(fecha, ahora) === grupo);
    if (suyos.length === 0) return null;
    return (
      <section key={grupo} aria-labelledby={`grupo-${grupo}`} className="mt-9">
        <h2
          id={`grupo-${grupo}`}
          className={cn(
            "font-titulo text-2xl font-medium",
            grupo === "vencido" && "text-destructive",
          )}
        >
          {GRUPOS[grupo]}
        </h2>
        <ul className="mt-3">
          {suyos.map((plazo) => (
            <Fila key={plazo.id} plazo={plazo} conExpediente={conExpediente} ahora={ahora} />
          ))}
        </ul>
      </section>
    );
  });
}

/** Botón que despliega el formulario para añadir. */
export function Anadir({ children }: { children: React.ReactNode }) {
  return (
    <details className="despliega">
      <summary className="tinta flex h-13 w-fit cursor-pointer list-none items-center rounded-2xl px-5 text-lg font-medium outline-offset-3 focus-visible:outline-3 [&::-webkit-details-marker]:hidden">
        Añadir plazo o tarea
      </summary>
      <div className="mt-5">{children}</div>
    </details>
  );
}

export function PlazosHechos({
  plazos,
  conExpediente = false,
}: {
  plazos: Plazo[];
  conExpediente?: boolean;
}) {
  if (plazos.length === 0) return null;
  return (
    <details className="despliega mt-10">
      <summary className="w-fit cursor-pointer rounded-lg py-2 text-lg font-medium outline-offset-3 focus-visible:outline-3">
        Últimos hechos
      </summary>
      <ul className="mt-2">
        {plazos.map((plazo) => (
          <Fila key={plazo.id} plazo={plazo} conExpediente={conExpediente} ahora={new Date()} />
        ))}
      </ul>
    </details>
  );
}

function Fila({
  plazo,
  conExpediente,
  ahora,
}: {
  plazo: Plazo;
  conExpediente: boolean;
  ahora: Date;
}) {
  const { id, tipo, titulo, fecha, hecho, hecho_en, expedientes: expediente } = plazo;
  const vencido = !hecho && estadoPlazo(fecha, ahora) === "vencido";

  return (
    <ViewTransition enter="pestana" exit="tarea-hecha" update="recolocar" default="none">
      <li className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-linea py-4">
        <div className="min-w-0 flex-[1_1_18rem]">
          <p
            className={cn(
              "text-xl leading-snug font-medium wrap-anywhere",
              hecho && "line-through",
            )}
          >
            {titulo}
          </p>
          <p className="mt-1 text-muted-foreground">
            {hecho && hecho_en ? (
              `Hecho el ${formatearFecha(hecho_en)}`
            ) : (
              <>
                <span
                  className={cn("font-semibold text-foreground", vencido && "text-destructive")}
                >
                  {cuandoEs(fecha, ahora)}
                </span>
                , {fechaYHora(plazo)}. {TIPOS[tipo]}
              </>
            )}
            .
          </p>
          {conExpediente && (
            <p className="mt-1 wrap-anywhere">
              <Link
                href={`/expedientes/${expediente.id}?parte=plazos`}
                className="underline underline-offset-4"
              >
                {expediente.titulo}
              </Link>
              , {expediente.clientes.nombre}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {!hecho && (
            <Link
              href={`/expedientes/${expediente.id}?parte=plazos&editar=${id}` as Route}
              aria-label={`Editar: ${titulo}`}
              className="grid size-11 place-items-center rounded-xl hover:bg-secondary focus-visible:outline-3"
            >
              <Pencil aria-hidden className="size-5" />
            </Link>
          )}
          <BotonMarcar id={id} titulo={titulo} hecho={hecho} />
        </div>
      </li>
    </ViewTransition>
  );
}

export function BotonMarcar({
  id,
  titulo,
  hecho,
  pequeno,
}: Pick<Plazo, "id" | "titulo" | "hecho"> & { pequeno?: boolean }) {
  return (
    <form action={marcar.bind(null, id, !hecho)}>
      <BotonHecho titulo={titulo} hecho={hecho} pequeno={pequeno} />
    </form>
  );
}
