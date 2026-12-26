import type { Metadata } from "next";
import { Pagina } from "@/components/pagina";
import { obtenerPerfil } from "@/features/acceso/perfil";
import { leerSegundoPaso } from "@/features/perfiles/datos";
import { SegundoPaso } from "@/features/perfiles/segundo-paso";
import { Ajustes } from "@/features/personalizar/ajustes";
import { CambiarFoto } from "@/features/perfiles/cambiar-foto";
import { leerMiPerfil } from "@/features/perfiles/datos";
import { FormularioPerfil } from "@/features/perfiles/formulario-perfil";
import { presenciaActual } from "@/features/perfiles/presencia";

export const metadata: Metadata = { title: "Mi perfil" };

export default async function PerfilPage() {
  const { id, papel } = await obtenerPerfil();
  const { perfil, companeros } = await leerMiPerfil(id);
  const actual = { ...perfil, presencia: presenciaActual(perfil.presencia, perfil.vuelta_en) };

  return (
    <Pagina titulo="Mi perfil" oscura>
      <Ajustes papel={papel} />
      <p className="mb-8 max-w-[60ch] text-lg text-suave">
        Tus clientes ven esta ficha. Así saben quién les atiende y si estás.
      </p>
      <FormularioPerfil perfil={actual} companeros={companeros}>
        <CambiarFoto id={id} nombre={perfil.nombre} fotoEn={perfil.foto_en} />
      </FormularioPerfil>
      {papel === "administracion" && (
        <SegundoPaso puesto={await leerSegundoPaso()} compartida={perfil.compartida} />
      )}
    </Pagina>
  );
}
