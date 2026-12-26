import { LogOut } from "lucide-react";
import { salir } from "@/features/acceso/acciones";
import type { Perfil } from "@/features/acceso/perfil";

export function Cuenta({ perfil }: { perfil: Pick<Perfil, "nombre" | "despacho"> }) {
  return (
    <div className="mt-auto pr-3 pb-5">
      <p className="truncate px-4 font-semibold text-white">{perfil.nombre}</p>
      <p className="truncate px-4 text-sm">{perfil.despacho}</p>
      <form action={salir} className="mt-2">
        <button
          type="submit"
          className="flex min-h-11 w-full items-center gap-3 rounded-lg px-4 outline-none hover:bg-sidebar-accent focus-visible:ring-3 focus-visible:ring-sidebar-ring"
        >
          <LogOut aria-hidden className="size-5" />
          Cerrar sesión
        </button>
      </form>
    </div>
  );
}
