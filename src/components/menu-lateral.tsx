import type { Perfil } from "@/features/acceso/perfil";
import { Cuenta } from "./cuenta";
import { Marca } from "./marca";
import { Navegacion } from "./navegacion";

export function MenuLateral({ perfil }: { perfil: Perfil }) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-8 pt-9 pl-3 md:flex">
      <div className="px-4">
        <Marca />
      </div>
      <Navegacion />
      <Cuenta perfil={perfil} />
    </aside>
  );
}
