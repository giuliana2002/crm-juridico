import type { Metadata } from "next";
import Link from "next/link";
import { Pagina } from "@/components/pagina";
import { listarOpciones } from "@/features/expedientes/datos";
import { listarPlazos } from "@/features/plazos/datos";
import { DiezDias } from "@/features/plazos/diez-dias";
import { FormularioPlazo } from "@/features/plazos/formulario-plazo";
import { Anadir, PlazosHechos, PlazosPendientes } from "@/features/plazos/lista";
import { hoy, sumarDias } from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export const metadata: Metadata = { title: "Plazos" };

export default async function PlazosPage() {
  const supabase = await crearClienteServidor();
  const [{ plazos, total }, { plazos: hechos }, expedientes] = await Promise.all([
    listarPlazos(supabase),
    listarPlazos(supabase, { hechos: true, limite: 10 }),
    listarOpciones(supabase),
  ]);
  const dia = hoy();

  return (
    <Pagina titulo="Plazos">
      <div className="max-w-4xl">
        {expedientes.length > 0 ? (
          <Anadir>
            <FormularioPlazo
              id={crypto.randomUUID()}
              expedientes={Object.fromEntries(
                expedientes.map(({ id, titulo, referencia }) => [id, `${titulo}, ${referencia}`]),
              )}
            />
          </Anadir>
        ) : (
          <p className="text-lg">
            Los plazos van dentro de un expediente.{" "}
            <Link href="/expedientes/nuevo" className="underline underline-offset-4">
              Crear un expediente
            </Link>
          </p>
        )}
        <div className="mt-9 max-w-xl">
          <DiezDias
            dias={Array.from({ length: 10 }, (_, indice) => sumarDias(dia, indice))}
            plazos={plazos}
          />
        </div>
        {plazos.length === 0 && (
          <p className="mt-9 text-lg text-muted-foreground">No hay plazos pendientes.</p>
        )}
        <PlazosPendientes plazos={plazos} conExpediente />
        {total > plazos.length && (
          <p className="mt-6 text-muted-foreground">
            Se ven los {plazos.length} más urgentes de {total}. El resto está en cada expediente.
          </p>
        )}
        <PlazosHechos plazos={hechos} conExpediente />
      </div>
    </Pagina>
  );
}
