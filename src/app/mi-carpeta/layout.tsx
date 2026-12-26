import Link from "next/link";
import { Marca } from "@/components/marca";
import { salir } from "@/features/acceso/acciones";
import { obtenerPerfilCliente } from "@/features/acceso/perfil";
import { MenuCliente } from "@/features/perfiles/menu-cliente";

/** Lo que ve un cliente: su carpeta y su perfil. */
export default async function MiCarpetaLayout({ children }: LayoutProps<"/mi-carpeta">) {
  await obtenerPerfilCliente();

  return (
    <div className="noche min-h-dvh text-white">
      <div className="mx-auto max-w-6xl px-5 pt-7 pb-20 md:px-12">
        <header className="flex items-center justify-between gap-4">
          <Link
            href="/mi-carpeta"
            aria-label="Despachator, ir a mi carpeta"
            className="rounded-xl outline-offset-3 outline-sidebar-ring focus-visible:outline-3"
          >
            <Marca />
          </Link>
          <form action={salir}>
            <button
              type="submit"
              className="min-h-11 rounded-xl border border-white/35 px-4 outline-offset-3 outline-sidebar-ring hover:bg-white/10 focus-visible:outline-3"
            >
              Cerrar sesión
            </button>
          </form>
        </header>
        <MenuCliente />
        <main className="mt-9">{children}</main>
      </div>
    </div>
  );
}
