import { Volver } from "@/features/navegacion/volver";
import { cn } from "@/lib/utils";
import { Cabecera } from "./cabecera";
import { Pantalla } from "./pantalla";

/** Página con la cabecera, el botón de volver y el título. */
export function Pagina({
  titulo,
  padre = { href: "/", nombre: "Inicio" },
  formulario = false,
  accion,
  oscura = false,
  children,
}: {
  titulo: string;
  /** Adónde lleva «Volver» si se entra directamente. */
  padre?: { href: string; nombre: string };
  formulario?: boolean;
  accion?: React.ReactNode;
  oscura?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Pantalla>
      <div className={cn(oscura && "noche min-h-dvh text-white")}>
        <div className="mx-auto max-w-6xl px-5 pt-7 pb-36 md:px-12">
          <Cabecera oscura={oscura} />
          <main id="contenido" tabIndex={-1} className="mt-6 outline-none md:mt-8">
            <Volver nombre={titulo} formulario={formulario} padre={padre} oscura={oscura} />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
              <h1 className="font-titulo text-4xl leading-tight font-medium tracking-tight wrap-anywhere md:text-5xl">
                {titulo}
              </h1>
              {accion}
            </div>
            <div className="mt-8">{children}</div>
          </main>
        </div>
      </div>
    </Pantalla>
  );
}
