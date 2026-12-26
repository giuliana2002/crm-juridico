"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import fondo from "@/assets/fondo-acceso.jpg";

/** Signo de párrafo en metal líquido; se desplaza un poco con el ratón. */
export function FondoAcceso() {
  const imagen = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    function mover({ clientX, clientY, pointerType }: PointerEvent) {
      if (!imagen.current || pointerType !== "mouse") return;
      const x = (clientX / innerWidth - 0.5) * -26;
      const y = (clientY / innerHeight - 0.5) * -18;
      imagen.current.style.transform = `translate(${x}px, ${y}px)`;
    }
    addEventListener("pointermove", mover);
    return () => removeEventListener("pointermove", mover);
  }, []);

  return (
    <div aria-hidden className="absolute inset-0">
      <div className="absolute -inset-[3%]">
        <Image
          ref={imagen}
          src={fondo}
          alt=""
          fill
          preload
          placeholder="blur"
          sizes="106vw"
          className="object-cover sepia-35 transition-transform duration-500 ease-out"
        />
      </div>
      <div className="absolute inset-x-0 top-0 h-48 bg-linear-to-b from-velo from-20% to-transparent" />
    </div>
  );
}
