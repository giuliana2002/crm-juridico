import { Navegacion } from "@/components/navegacion";
import { VentanaBusqueda } from "@/features/busqueda/ventana";
import { obtenerPerfil } from "@/features/acceso/perfil";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { fondo } = await obtenerPerfil();

  return (
    <div data-fondo={fondo ?? "noche"} className="claro min-h-dvh">
      <a
        href="#contenido"
        className="oro sr-only z-50 rounded-lg px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Saltar al contenido
      </a>
      {children}
      <Navegacion />
      <VentanaBusqueda />
    </div>
  );
}
