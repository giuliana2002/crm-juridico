import type { Metadata } from "next";
import { FormularioRegistro } from "@/features/acceso/formulario-registro";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function RegistroPage() {
  return <FormularioRegistro />;
}
