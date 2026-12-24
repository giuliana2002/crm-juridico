import { Building2, CircleUserRound, LogOut, Palette, UserRoundCheck } from "lucide-react";
import Link from "next/link";
import { Foto } from "@/components/foto";
import { salir } from "@/features/acceso/acciones";
import type { Perfil } from "@/features/acceso/perfil";
import { PRESENCIAS } from "@/features/perfiles/presencia";
import { cn } from "@/lib/utils";

export function Cuenta({
  perfil,
  pendientes,
  oscura = false,
}: {
  perfil: Pick<Perfil, "id" | "nombre" | "despacho" | "fotoEn" | "presencia">;
  /** Solicitudes sin responder. Solo lo recibe la administración, que es quien las ve. */
  pendientes?: number;
  oscura?: boolean;
}) {
  return (
    <>
      <button
        type="button"
        popoverTarget="cuenta"
        aria-label={`Cuenta de ${perfil.nombre}`}
        className={cn(
          "rounded-full outline-offset-3 focus-visible:outline-3",
          oscura && "outline-sidebar-ring",
        )}
      >
        <Foto
          id={perfil.id}
          nombre={perfil.nombre}
          fotoEn={perfil.fotoEn}
          presencia={perfil.presencia}
          className="size-11 text-sm"
        />
      </button>
      <div
        id="cuenta"
        popover="auto"
        className="hoja aparece fixed inset-auto top-20 right-5 w-72 supports-[position-area:bottom]:inset-auto supports-[position-area:bottom]:my-2 supports-[position-area:bottom]:[position-area:bottom_span-left] max-w-[calc(100vw-2.5rem)] rounded-2xl p-5 text-foreground"
      >
        <p className="font-semibold wrap-anywhere">{perfil.nombre}</p>
        <p className="text-muted-foreground wrap-anywhere">{perfil.despacho}</p>
        <Link
          href="/perfil"
          className="-mx-2 mt-3 flex min-h-11 items-center gap-3 rounded-lg px-2 hover:bg-secondary focus-visible:outline-3"
        >
          <CircleUserRound aria-hidden className="size-5" />
          Mi perfil
          <span className="ml-auto text-sm text-muted-foreground">
            {PRESENCIAS[perfil.presencia]}
          </span>
        </Link>
        <Link
          href="/espacio"
          className="-mx-2 flex min-h-11 items-center gap-3 rounded-lg px-2 hover:bg-secondary focus-visible:outline-3"
        >
          <Palette aria-hidden className="size-5" />
          Mi espacio
        </Link>
        {pendientes !== undefined && (
          <Link
            href="/despacho"
            className="-mx-2 flex min-h-11 items-center gap-3 rounded-lg px-2 hover:bg-secondary focus-visible:outline-3"
          >
            <Building2 aria-hidden className="size-5" />
            El despacho
          </Link>
        )}
        {pendientes !== undefined && (
          <Link
            href="/accesos"
            className="-mx-2 flex min-h-11 items-center gap-3 rounded-lg px-2 hover:bg-secondary focus-visible:outline-3"
          >
            <UserRoundCheck aria-hidden className="size-5" />
            Quién puede entrar
            {pendientes > 0 && (
              <span className="ml-auto rounded-full bg-[#f3d781] px-2.5 py-0.5 text-sm font-semibold">
                {pendientes}
                <span className="sr-only"> sin responder</span>
              </span>
            )}
          </Link>
        )}
        <form action={salir} className="mt-3 border-t pt-3">
          <button
            type="submit"
            className="-mx-2 flex min-h-11 w-full items-center gap-3 rounded-lg px-2 hover:bg-secondary focus-visible:outline-3"
          >
            <LogOut aria-hidden className="size-5" />
            Cerrar sesión
          </button>
        </form>
      </div>
    </>
  );
}
