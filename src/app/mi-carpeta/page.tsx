import type { Metadata } from "next";
import { obtenerPerfilCliente } from "@/features/acceso/perfil";
import { misAsuntos } from "@/features/accesos/datos";
import { leerEquipo } from "@/features/perfiles/datos";
import { FichaAbogado } from "@/features/perfiles/ficha-abogado";
import { presenciaActual } from "@/features/perfiles/presencia";
import { SALUDO } from "@/features/personalizar/opciones";
import { ESTADOS, FASES, MATERIAS } from "@/features/expedientes/validacion";

export const metadata: Metadata = { title: "Mi carpeta" };

/** Lo que ve un cliente al entrar. */
export default async function MiCarpetaPage() {
  const perfil = await obtenerPerfilCliente();
  const [asuntos, equipo] = await Promise.all([misAsuntos(), leerEquipo()]);

  return (
    <>
      <h1 className="font-titulo text-4xl leading-tight font-medium tracking-tight wrap-anywhere md:text-5xl">
        Hola, {perfil.trato ?? perfil.nombre.split(" ")[0]}
      </h1>
      <p className="mt-3 text-lg text-[#d8dfeb]">
        {asuntos.length === 0
          ? `${perfil.despacho} todavía no ha abierto tu asunto. Cuando lo haga, lo verás aquí.`
          : (perfil.saludo ?? SALUDO)}
      </p>
      <div className="mt-9 grid items-start gap-9 lg:grid-cols-[1.7fr_1fr]">
        {asuntos.length > 0 && (
          <ul className="grid gap-5">
            {asuntos.map(({ id, titulo, referencia, materia, fase, estado }) => (
              <li key={id} className="hoja rounded-[1.75rem] p-6 text-foreground md:p-8">
                <h2 className="font-titulo text-2xl font-medium wrap-anywhere">{titulo}</h2>
                <p className="mt-1 text-muted-foreground">
                  {MATERIAS[materia]}, referencia {referencia}
                </p>
                {estado === "abierto" ? (
                  <Recorrido fase={fase} />
                ) : (
                  <p className="mt-5 text-lg font-semibold">{ESTADOS[estado]}</p>
                )}
              </li>
            ))}
          </ul>
        )}
        <section aria-labelledby="equipo">
          <h2 id="equipo" className="mb-4 font-titulo text-2xl font-medium">
            Quién te atiende
          </h2>
          <ul className="grid gap-5">
            {equipo.map((persona) => (
              <li key={persona.id} className="rounded-[1.75rem] ring-1 ring-white/20">
                <FichaAbogado
                  persona={{
                    ...persona,
                    presencia: presenciaActual(persona.presencia, persona.vuelta_en),
                  }}
                />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

function Recorrido({ fase }: { fase: keyof typeof FASES }) {
  const fases = Object.keys(FASES) as (keyof typeof FASES)[];
  const actual = fases.indexOf(fase);
  return (
    <ol className="mt-6 grid gap-2 sm:grid-cols-5">
      {fases.map((clave, indice) => (
        <li
          key={clave}
          aria-current={indice === actual ? "step" : undefined}
          className={
            indice === actual
              ? "border-t-6 border-dorado pt-2 text-lg font-semibold"
              : indice < actual
                ? "border-t-6 border-foreground pt-2 text-lg"
                : "border-t-6 border-input pt-2 text-lg text-muted-foreground"
          }
        >
          {FASES[clave]}
        </li>
      ))}
    </ol>
  );
}
