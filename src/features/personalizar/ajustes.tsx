import { Pestanas } from "@/components/pestanas";
import type { Papel } from "@/features/acceso/perfil";

export function Ajustes({ papel }: { papel: Papel }) {
  return (
    <Pestanas
      etiqueta="Ajustes"
      className="mb-8"
      paginas={[
        { href: "/perfil", nombre: "Mi perfil" },
        { href: "/espacio", nombre: "Mi espacio" },
        ...(papel === "administracion"
          ? ([
              { href: "/despacho", nombre: "El despacho" },
              { href: "/accesos", nombre: "Quién puede entrar" },
            ] as const)
          : []),
      ]}
    />
  );
}
