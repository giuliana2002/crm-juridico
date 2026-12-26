import { CalendarClock, FileText, FolderClosed, Users, type LucideIcon } from "lucide-react";
import type { Route } from "next";

export type Seccion = { href: Route; nombre: string; icono: LucideIcon };

export const SECCIONES: Seccion[] = [
  { href: "/clientes", nombre: "Clientes", icono: Users },
  { href: "/expedientes", nombre: "Expedientes", icono: FolderClosed },
  { href: "/documentos", nombre: "Documentos", icono: FileText },
  { href: "/plazos", nombre: "Plazos", icono: CalendarClock },
];
