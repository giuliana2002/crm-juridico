import Image from "next/image";
import logo from "@/assets/logo-despachator.png";

/** Logotipo de Despachator. El texto toma el color de donde se ponga. */
export function Marca() {
  return (
    <span className="flex items-center gap-3 font-titulo text-xl leading-none font-medium">
      <Image src={logo} alt="" width={44} height={44} className="rounded-xl" />
      Despachator
    </span>
  );
}
