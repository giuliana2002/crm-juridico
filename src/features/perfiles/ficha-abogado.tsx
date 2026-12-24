import { Phone } from "lucide-react";
import { Foto } from "@/components/foto";
import { explicarPresencia, PRESENCIAS, type Presencia } from "./presencia";

/** Cómo ve un cliente a quien le atiende. */
export function FichaAbogado({
  persona,
}: {
  persona: {
    id: string;
    nombre: string;
    foto_en: string | null;
    telefono: string | null;
    especialidad: string | null;
    presentacion: string | null;
    presencia: Presencia;
    vuelta_en: string | null;
    suplente: string | null;
    suplente_telefono?: string | null;
  };
}) {
  const { id, nombre, foto_en, especialidad, presentacion, presencia, vuelta_en, suplente } =
    persona;
  const fuera = presencia === "vacaciones" && suplente;
  const telefono = fuera ? persona.suplente_telefono : persona.telefono;

  return (
    <div className="noche rounded-[1.75rem] p-6 text-white">
      <div className="flex items-center gap-4">
        <Foto id={id} nombre={nombre} fotoEn={foto_en} presencia={presencia} />
        <div className="min-w-0">
          <p className="font-titulo text-2xl leading-tight font-medium wrap-anywhere">{nombre}</p>
          {especialidad && <p className="mt-1 text-[#d8dfeb] wrap-anywhere">{especialidad}</p>}
        </div>
      </div>
      <p className="mt-5 text-lg">
        <strong>{PRESENCIAS[presencia]}.</strong>{" "}
        {explicarPresencia(presencia, vuelta_en, suplente)}
      </p>
      {presentacion && <p className="mt-3 text-lg text-[#d8dfeb] wrap-anywhere">{presentacion}</p>}
      {telefono && (
        <a
          href={`tel:${telefono.replace(/[^\d+]/g, "")}`}
          className="oro mt-5 flex min-h-13 items-center justify-center gap-2.5 rounded-2xl px-4 text-center text-lg font-semibold text-foreground outline-offset-3 outline-sidebar-ring focus-visible:outline-3"
        >
          <Phone aria-hidden className="size-5 shrink-0" />
          Llamar {fuera ? `a ${suplente}` : `al ${telefono}`}
        </a>
      )}
    </div>
  );
}
