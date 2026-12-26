import Image from "next/image";
import logo from "@/assets/logo-despachator.png";

/** Logotipo de Despachator, pensado para fondo azul marino. */
export function Marca() {
  return (
    <span className="flex items-center gap-2 text-lg leading-none font-bold tracking-tight text-[#f7f3ea]">
      <Image src={logo} alt="" width={33} height={33} className="rounded-[24%]" />
      Despachator
    </span>
  );
}
