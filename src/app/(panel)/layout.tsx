import { MenuLateral } from "@/components/menu-lateral";
import { MenuMovil } from "@/components/menu-movil";
import { obtenerPerfil } from "@/features/acceso/perfil";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const perfil = await obtenerPerfil();

  return (
    <div className="flex min-h-dvh flex-col bg-sidebar text-sidebar-foreground md:flex-row">
      <a
        href="#contenido"
        className="sr-only z-50 rounded-md bg-dorado px-4 py-2 font-semibold text-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Saltar al contenido
      </a>
      <MenuMovil perfil={perfil} />
      <MenuLateral perfil={perfil} />
      <main
        id="contenido"
        tabIndex={-1}
        className="min-w-0 flex-1 bg-card px-5 text-foreground py-7 outline-none md:my-3 md:mr-3 md:rounded-xl md:px-10 md:py-9"
      >
        {children}
      </main>
    </div>
  );
}
