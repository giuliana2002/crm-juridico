import Link from "next/link";
import { Pestanas } from "@/components/pestanas";
import { salir } from "@/features/acceso/acciones";
import { obtenerPerfilCliente } from "@/features/acceso/perfil";
import { MarcaDespacho } from "@/features/personalizar/marca-despacho";

/** Lo que ve un cliente, con la imagen de su despacho o el fondo que haya elegido. */
export default async function MiCarpetaLayout({ children }: LayoutProps<"/mi-carpeta">) {
  const perfil = await obtenerPerfilCliente();

  return (
    <div
      data-fondo={perfil.fondo ?? perfil.color}
      data-letra={perfil.letra}
      className="noche min-h-dvh text-white"
    >
      <div className="mx-auto max-w-6xl px-5 pt-7 pb-20 md:px-12">
        <header className="flex items-center justify-between gap-4">
          <Link
            href="/mi-carpeta"
            aria-label={`${perfil.despacho}, ir a mi carpeta`}
            className="min-w-0 rounded-xl outline-offset-3 outline-sidebar-ring focus-visible:outline-3"
          >
            <MarcaDespacho id={perfil.despachoId} nombre={perfil.despacho} logoEn={perfil.logoEn} />
          </Link>
          <form action={salir}>
            <button
              type="submit"
              className="min-h-11 shrink-0 rounded-xl border border-white/35 px-4 outline-offset-3 outline-sidebar-ring hover:bg-white/10 focus-visible:outline-3"
            >
              Cerrar sesión
            </button>
          </form>
        </header>
        <Pestanas
          etiqueta="Tu cuenta"
          className="mt-9"
          paginas={[
            { href: "/mi-carpeta", nombre: "Mi carpeta" },
            { href: "/mi-carpeta/perfil", nombre: "Mi perfil" },
            { href: "/mi-carpeta/a-mi-manera", nombre: "A mi manera" },
          ]}
        />
        <main className="mt-9">{children}</main>
      </div>
    </div>
  );
}
