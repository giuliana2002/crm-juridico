import { MenuLateral } from "@/components/menu-lateral";
import { MenuMovil } from "@/components/menu-movil";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-sidebar text-sidebar-foreground md:flex-row">
      <a
        href="#contenido"
        className="sr-only z-50 rounded-md bg-dorado px-4 py-2 font-semibold text-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Saltar al contenido
      </a>
      <MenuMovil />
      <MenuLateral />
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
