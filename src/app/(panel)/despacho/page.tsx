import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Pagina } from "@/components/pagina";
import { obtenerPerfil } from "@/features/acceso/perfil";
import { Ajustes } from "@/features/personalizar/ajustes";
import { FormularioDespacho } from "@/features/personalizar/formulario-despacho";

export const metadata: Metadata = { title: "El despacho" };

export default async function DespachoPage() {
  const { papel, despachoId, despacho, color, saludo, logoEn } = await obtenerPerfil();
  if (papel !== "administracion") redirect("/");

  return (
    <Pagina titulo="El despacho" oscura>
      <Ajustes papel={papel} />
      <p className="mb-8 text-lg text-[#d8dfeb]">
        Así ven tus clientes el despacho, en su carpeta y al usar su código.
      </p>
      <FormularioDespacho
        id={despachoId}
        nombre={despacho}
        saludo={saludo}
        color={color}
        logoEn={logoEn}
      />
    </Pagina>
  );
}
