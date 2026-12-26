import Image from "next/image";
import { siglas } from "@/lib/nombre";
import { cn } from "@/lib/utils";

/** Logotipo de un despacho o, si no lo ha subido, sus siglas sobre su color. */
export function Logotipo({
  id,
  nombre,
  logoEn,
  className,
}: {
  id: string;
  nombre: string;
  logoEn: string | null;
  className?: string;
}) {
  const caja = "grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl";
  if (!logoEn) {
    return (
      <span
        aria-hidden
        className={cn(
          caja,
          "muestra font-titulo font-medium text-white ring-1 ring-white/40",
          className,
        )}
      >
        {siglas(nombre)}
      </span>
    );
  }
  return (
    <span aria-hidden className={cn(caja, "bg-white p-1 ring-1 ring-black/10", className)}>
      <Image
        src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/logotipos/${id}?v=${Date.parse(logoEn)}`}
        alt=""
        width={128}
        height={128}
        unoptimized
        className="size-full object-contain"
      />
    </span>
  );
}

export function MarcaDespacho(despacho: { id: string; nombre: string; logoEn: string | null }) {
  return (
    <span className="flex min-w-0 items-center gap-3 font-titulo text-xl leading-tight font-medium">
      <Logotipo {...despacho} />
      <span className="min-w-0 wrap-anywhere">{despacho.nombre}</span>
    </span>
  );
}
