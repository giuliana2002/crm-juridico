import Link from "next/link";
import { obtenerPerfil } from "@/features/acceso/perfil";
import { BotonBuscar } from "@/features/busqueda/ventana";
import { cn } from "@/lib/utils";
import { Cuenta } from "./cuenta";
import { Marca } from "./marca";

/** Lo que está siempre arriba: logotipo, que lleva a Inicio, buscador y cuenta. */
export async function Cabecera({
  oscura = false,
  buscador = true,
  corta = false,
}: {
  oscura?: boolean;
  buscador?: boolean;
  /** Para columnas estrechas: el buscador se queda en su icono. */
  corta?: boolean;
}) {
  const perfil = await obtenerPerfil();

  return (
    <header
      style={{ viewTransitionName: "cabecera" }}
      className="flex items-center justify-between gap-4"
    >
      <Link
        href="/"
        aria-label="Despachator, ir a Inicio"
        transitionTypes={["seccion"]}
        className={cn(
          "rounded-xl outline-offset-3 focus-visible:outline-3",
          oscura && "outline-sidebar-ring",
        )}
      >
        <Marca />
      </Link>
      <div className="flex items-center gap-3">
        {buscador && <BotonBuscar claro={!oscura} corto={corta} />}
        <Cuenta perfil={perfil} oscura={oscura} />
      </div>
    </header>
  );
}
