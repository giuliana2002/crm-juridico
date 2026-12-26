import Image from "next/image";
import logo from "@/assets/logo-despachator.png";

export function Marca() {
  return (
    <span className="flex items-center gap-3 font-titulo text-xl leading-none font-medium">
      <Image src={logo} alt="" width={44} height={44} className="rounded-xl" />
      Despachator
    </span>
  );
}
