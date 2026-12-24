import { obtenerPerfil } from "@/features/acceso/perfil";
import { Cuenta } from "./cuenta";
import { Marca } from "./marca";

/** Página clara con el logotipo y la cuenta arriba. */
export async function Pagina({
  titulo,
  accion,
  children,
}: {
  titulo: string;
  accion?: React.ReactNode;
  children: React.ReactNode;
}) {
  const perfil = await obtenerPerfil();

  return (
    <div className="mx-auto max-w-6xl px-5 pt-7 pb-36 md:px-12">
      <header className="flex items-center justify-between gap-4">
        <Marca />
        <Cuenta perfil={perfil} />
      </header>
      <main id="contenido" tabIndex={-1} className="mt-10 outline-none md:mt-14">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <h1 className="font-titulo text-4xl leading-tight font-medium tracking-tight md:text-5xl">
            {titulo}
          </h1>
          {accion}
        </div>
        <div className="mt-8">{children}</div>
      </main>
    </div>
  );
}
