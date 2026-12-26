import { obtenerPerfil } from "@/features/acceso/perfil";
import { BotonBuscar } from "@/features/busqueda/ventana";
import { cn } from "@/lib/utils";
import { Cuenta } from "./cuenta";
import { Marca } from "./marca";

/** Página con el logotipo y la cuenta arriba. */
export async function Pagina({
  titulo,
  accion,
  oscura = false,
  children,
}: {
  titulo: string;
  accion?: React.ReactNode;
  oscura?: boolean;
  children: React.ReactNode;
}) {
  const perfil = await obtenerPerfil();

  return (
    <div className={cn(oscura && "noche min-h-dvh text-white")}>
    <div className="mx-auto max-w-6xl px-5 pt-7 pb-36 md:px-12">
      <header className="flex items-center justify-between gap-4">
        <Marca />
        <div className="flex items-center gap-3">
          <BotonBuscar claro={!oscura} />
          <Cuenta perfil={perfil} oscura={oscura} />
        </div>
      </header>
      <main id="contenido" tabIndex={-1} className="mt-10 outline-none md:mt-14">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <h1 className="font-titulo text-4xl leading-tight font-medium tracking-tight wrap-anywhere md:text-5xl">
            {titulo}
          </h1>
          {accion}
        </div>
        <div className="mt-8">{children}</div>
      </main>
    </div>
    </div>
  );
}
