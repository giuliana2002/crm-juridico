import type { Metadata } from "next";
import { Marca } from "@/components/marca";
import { salir } from "@/features/acceso/acciones";
import { obtenerPerfilCliente } from "@/features/acceso/perfil";
import { misAsuntos } from "@/features/accesos/datos";
import { ESTADOS, FASES, MATERIAS } from "@/features/expedientes/validacion";

export const metadata: Metadata = { title: "Mi carpeta" };

/** Lo que ve un cliente al entrar. */
export default async function MiCarpetaPage() {
  const perfil = await obtenerPerfilCliente();
  const asuntos = await misAsuntos();

  return (
    <div className="noche min-h-dvh text-white">
      <div className="mx-auto max-w-4xl px-5 pt-7 pb-20 md:px-12">
        <header className="flex items-center justify-between gap-4">
          <Marca />
          <form action={salir}>
            <button
              type="submit"
              className="min-h-11 rounded-xl border border-white/35 px-4 outline-offset-3 outline-sidebar-ring hover:bg-white/10 focus-visible:outline-3"
            >
              Cerrar sesión
            </button>
          </form>
        </header>
        <main className="mt-12">
          <h1 className="font-titulo text-4xl leading-tight font-medium tracking-tight wrap-anywhere md:text-5xl">
            Hola, {perfil.nombre.split(" ")[0]}
          </h1>
          <p className="mt-3 text-lg text-[#d8dfeb]">
            {asuntos.length === 0
              ? `${perfil.despacho} todavía no ha abierto tu asunto. Cuando lo haga, lo verás aquí.`
              : `Así van tus asuntos en ${perfil.despacho}.`}
          </p>
          <ul className="mt-9 grid gap-5">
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
        </main>
      </div>
    </div>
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
