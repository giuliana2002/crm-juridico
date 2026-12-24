import { CambiarImagen } from "@/components/cambiar-imagen";
import { Foto } from "@/components/foto";
import { cambiarFoto } from "./acciones";

export function CambiarFoto({
  id,
  nombre,
  fotoEn,
}: {
  id: string;
  nombre: string;
  fotoEn: string | null;
}) {
  return (
    <CambiarImagen
      tipo="foto"
      etiqueta="Foto de perfil"
      puesta={fotoEn !== null}
      accion={cambiarFoto}
    >
      <Foto id={id} nombre={nombre} fotoEn={fotoEn} className="size-26 text-3xl" />
    </CambiarImagen>
  );
}
