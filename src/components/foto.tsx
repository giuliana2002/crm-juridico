import Image from "next/image";
import { COLOR_PRESENCIA, type Presencia } from "@/features/perfiles/presencia";
import { iniciales } from "@/lib/nombre";
import { cn } from "@/lib/utils";

/** Foto de una persona o, si no la tiene, sus iniciales. Es un adorno: el nombre va al lado. */
export function Foto({
  id,
  nombre,
  fotoEn,
  presencia,
  className,
}: {
  id: string;
  nombre: string;
  fotoEn: string | null;
  presencia?: Presencia;
  className?: string;
}) {
  return (
    <span aria-hidden className={cn("relative block size-22 shrink-0 text-2xl", className)}>
      {fotoEn ? (
        <Image
          // La fecha cambia con cada foto: así nunca se ve la anterior.
          src={`/fotos/${id}?v=${Date.parse(fotoEn)}`}
          alt=""
          width={176}
          height={176}
          unoptimized
          className="size-full rounded-full object-cover"
        />
      ) : (
        <span className="grid size-full place-items-center rounded-full bg-[#1c3f99] font-semibold text-white ring-1 ring-white/40">
          {iniciales(nombre)}
        </span>
      )}
      {presencia && (
        <span
          className={cn(
            "absolute right-0 bottom-0 size-[28%] rounded-full border-2 border-white",
            COLOR_PRESENCIA[presencia],
          )}
        />
      )}
    </span>
  );
}
