"use client";

import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { Perfil } from "@/features/acceso/perfil";
import { Cuenta } from "./cuenta";
import { Marca } from "./marca";
import { Navegacion } from "./navegacion";

export function MenuMovil({ perfil }: { perfil: Perfil }) {
  const [abierto, setAbierto] = useState(false);

  return (
    <header className="flex items-center justify-between py-2 pr-2 pl-5 md:hidden">
      <Marca />
      <Sheet open={abierto} onOpenChange={setAbierto}>
        <SheetTrigger asChild>
          <Button variant="ghost" className="size-11 hover:bg-sidebar-accent hover:text-white focus-visible:ring-sidebar-ring aria-expanded:bg-sidebar-accent aria-expanded:text-white" aria-label="Abrir menú">
            <Menu className="size-6" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" showCloseButton={false} className="bg-sidebar pl-3 text-base text-sidebar-foreground">
          <div className="flex items-center justify-between pt-2 pr-2 pl-2">
            <SheetTitle>
              <Marca />
            </SheetTitle>
            <SheetClose asChild>
              <Button variant="ghost" className="size-11 hover:bg-sidebar-accent hover:text-white focus-visible:ring-sidebar-ring aria-expanded:bg-sidebar-accent aria-expanded:text-white" aria-label="Cerrar menú">
                <X className="size-6" />
              </Button>
            </SheetClose>
          </div>
          <SheetDescription className="sr-only">Secciones de la aplicación</SheetDescription>
          <Navegacion alNavegar={() => setAbierto(false)} />
          <Cuenta perfil={perfil} />
        </SheetContent>
      </Sheet>
    </header>
  );
}
