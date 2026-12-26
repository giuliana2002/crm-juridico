import { Check } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Documento } from "@/features/documentos/datos";
import { FormularioPlazo } from "@/features/plazos/formulario-plazo";
import { TIPOS } from "@/features/plazos/validacion";
import { formatearFecha } from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { guardarResumen } from "./acciones";
import { idPropuesta, leerDocumento, type Propuesta } from "./lectura";

/** Lo que se saca de un documento. No guarda nada: cada cosa la confirma el abogado. */
export async function PanelLectura({
  documento,
  apuntar,
}: {
  documento: Documento;
  /** Propuesta que se está revisando. */
  apuntar?: string;
}) {
  const supabase = await crearClienteServidor();
  const lectura = await leerDocumento(supabase, documento);

  if (!lectura) {
    return (
      <Marco>
        <p className="mt-3 max-w-prose text-lg">
          Este documento no es uno de los de ejemplo, así que no se ha leído ni se ha sacado nada de
          él. La lectura está simulada y solo funciona con los documentos ficticios que trae la
          aplicación.
        </p>
      </Marco>
    );
  }

  const expedienteId = documento.expediente_id;
  const [plazos, notas] = expedienteId
    ? await Promise.all([
        supabase.from("plazos").select("id, tipo, fecha, hora").eq("expediente_id", expedienteId),
        supabase.from("actuaciones").select("id").eq("id", idPropuesta(documento.id, "resumen")),
      ])
    : [
        { data: [], error: null },
        { data: [], error: null },
      ];
  if (plazos.error || notas.error) {
    throw new Error("No se ha podido leer el expediente.", { cause: plazos.error ?? notas.error });
  }

  function apuntada({ tipo, titulo, fecha, hora }: Propuesta) {
    return (plazos.data ?? []).some(
      (plazo) =>
        plazo.id === idPropuesta(documento.id, titulo) ||
        (fecha !== undefined &&
          plazo.tipo === tipo &&
          plazo.fecha === fecha &&
          plazo.hora?.slice(0, 5) === hora),
    );
  }

  return (
    <Marco>
      <p className="mt-3 max-w-prose text-xl leading-relaxed">{lectura.resumen}</p>
      {expedienteId &&
        (notas.data.length > 0 ? (
          <Apuntado>Resumen guardado en la actividad</Apuntado>
        ) : (
          <form action={guardarResumen.bind(null, documento.id)} className="mt-4">
            <Button type="submit" variant="outline" size="xl" className="h-12 bg-white">
              Guardar el resumen
            </Button>
          </form>
        ))}

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <section>
          <h3 className="font-titulo text-xl font-medium">Quién aparece</h3>
          {lectura.partes.length === 0 && <p className="mt-2">No nombra a nadie.</p>}
          <dl className="mt-2">
            {lectura.partes.map(({ nombre, papel }) => (
              <div key={nombre} className="border-t border-[#d5dce6] py-2.5">
                <dt className="text-muted-foreground">{papel}</dt>
                <dd className="text-lg wrap-anywhere">{nombre}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <h3 className="font-titulo text-xl font-medium">Fechas</h3>
          {lectura.fechas.length === 0 && <p className="mt-2">No trae ninguna fecha concreta.</p>}
          <ul className="mt-2">
            {lectura.fechas.map(({ fecha, que, cita }) => (
              <li key={fecha} className="border-t border-[#d5dce6] py-2.5">
                <p className="text-lg">
                  <span className="font-semibold">{formatearFecha(fecha)}</span>. {que}
                </p>
                <p className="mt-1 text-muted-foreground">Lo dice aquí: «{cita}»</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {lectura.propuestas.length > 0 && (
        <section className="mt-8">
          <h3 className="font-titulo text-xl font-medium">Qué podrías apuntar</h3>
          <p className="mt-1 text-muted-foreground">
            {expedienteId
              ? "Nada se guarda hasta que lo revisas. Si falta la fecha, ponla tú: la aplicación no calcula plazos."
              : "Para apuntarlo, el documento tiene que estar en un expediente."}
          </p>
          <ul className="mt-3">
            {lectura.propuestas.map((propuesta) => {
              const { tipo, titulo, fecha, hora } = propuesta;
              const hecha = apuntada(propuesta);
              return (
                <li key={titulo} className="border-t border-[#d5dce6] py-4">
                  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                    <div className="min-w-0 flex-[1_1_18rem]">
                      <p className="text-lg font-medium">{titulo}</p>
                      <p className="text-muted-foreground">
                        {TIPOS[tipo]}, {fecha ? formatearFecha(fecha) : "sin fecha"}
                        {hora && `, ${hora}`}
                      </p>
                    </div>
                    {hecha ? (
                      <Apuntado>Ya está en Plazos</Apuntado>
                    ) : (
                      expedienteId &&
                      apuntar !== titulo && (
                        <Link
                          href={
                            `/documentos/${documento.id}?leer=si&apuntar=${encodeURIComponent(titulo)}` as Route
                          }
                          scroll={false}
                          replace
                          aria-label={`Revisar y apuntar: ${titulo}`}
                          className="tinta flex h-12 items-center rounded-[0.875rem] px-5 font-medium outline-offset-3 focus-visible:outline-3"
                        >
                          Revisar y apuntar
                        </Link>
                      )
                    )}
                  </div>
                  {!hecha && expedienteId && apuntar === titulo && (
                    <div className="mt-4">
                      <FormularioPlazo
                        id={idPropuesta(documento.id, titulo)}
                        expedienteId={expedienteId}
                        propuesta={propuesta}
                      />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </Marco>
  );
}

function Marco({ children }: { children: React.ReactNode }) {
  return (
    <section
      aria-labelledby="lectura"
      className="aviso mt-7 max-w-4xl rounded-[1.625rem] p-6 md:p-8"
    >
      <h2 id="lectura" className="font-titulo text-2xl font-medium">
        Lectura del documento
      </h2>
      <p className="mt-2 w-fit rounded-lg bg-[#f3d781] px-3 py-1.5 font-medium">
        Simulada: aquí no ha leído nada ninguna IA. Las respuestas estaban preparadas.
      </p>
      {children}
    </section>
  );
}

function Apuntado({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="mt-4 flex items-center gap-2 font-medium first:mt-0">
      <Check aria-hidden className="size-5" />
      {children}
    </p>
  );
}
