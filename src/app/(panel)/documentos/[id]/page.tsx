import { Download, ExternalLink, FileSearch } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, ViewTransition } from "react";
import { Pagina } from "@/components/pagina";
import { Button } from "@/components/ui/button";
import { formatearTamano, nombreTipo, vistaPrevia } from "@/features/documentos/archivo";
import { obtenerDocumento } from "@/features/documentos/datos";
import { PanelLectura } from "@/features/lectura/panel";
import { formatearFecha } from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/servidor";

const leer = cache(async (id: string) => obtenerDocumento(await crearClienteServidor(), id));

export async function generateMetadata({
  params,
}: PageProps<"/documentos/[id]">): Promise<Metadata> {
  return { title: (await leer((await params).id))?.nombre ?? "Documento" };
}

export default async function DocumentoPage({
  params,
  searchParams,
}: PageProps<"/documentos/[id]">) {
  const documento = await leer((await params).id);
  if (!documento) notFound();
  const { leer: leyendo, apuntar } = await searchParams;
  const archivo = `/documentos/${documento.id}/archivo`;
  const vista = vistaPrevia(documento.nombre);

  return (
    <Pagina
      titulo={documento.nombre}
      padre={
        documento.expediente_id && documento.expediente
          ? {
              href: `/expedientes/${documento.expediente_id}?parte=documentos`,
              nombre: documento.expediente,
            }
          : { href: `/clientes/${documento.cliente_id}`, nombre: documento.cliente ?? "Clientes" }
      }
    >
      <p className="-mt-3 text-lg">
        De{" "}
        <Link href={`/clientes/${documento.cliente_id}`} className="underline underline-offset-4">
          {documento.cliente}
        </Link>
        {documento.expediente_id && (
          <>
            , en{" "}
            <Link
              href={`/expedientes/${documento.expediente_id}?parte=documentos`}
              className="underline underline-offset-4"
            >
              {documento.expediente}
            </Link>
          </>
        )}
        . {nombreTipo(documento.nombre)} de {formatearTamano(documento.tamano)}, subido el{" "}
        {formatearFecha(documento.creado_en)}.
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <Button asChild variant="oro" size="xl">
          <a href={`${archivo}?descargar`}>
            <Download aria-hidden className="size-5" />
            Descargar
          </a>
        </Button>
        {!leyendo && (
          <Button asChild variant="outline" size="xl" className="bg-white">
            <Link href={`/documentos/${documento.id}?leer=si`} scroll={false} replace>
              <FileSearch aria-hidden className="size-5" />
              Leer con IA (simulado)
            </Link>
          </Button>
        )}
        {vista && (
          <a
            href={archivo}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-11 items-center gap-2 px-3 text-lg underline underline-offset-4"
          >
            <ExternalLink aria-hidden className="size-5" />
            Abrir en otra pestaña
          </a>
        )}
      </div>
      {leyendo && (
        <PanelLectura
          documento={documento}
          apuntar={typeof apuntar === "string" ? apuntar : undefined}
        />
      )}
      {vista === "pdf" && (
        // Los móviles no enseñan un PDF dentro de otra página; allí se abre aparte.
        <ViewTransition name={`documento-${documento.id}`} share="hoja-abierta" default="none">
          <iframe
            src={archivo}
            title={`Vista de ${documento.nombre}`}
            className="hoja mt-7 h-[80vh] w-full rounded-2xl pointer-coarse:hidden"
          />
        </ViewTransition>
      )}
      {vista === "imagen" && (
        // El enlace caduca y es privado: no puede pasar por el optimizador de imágenes.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={archivo} alt={documento.nombre} className="hoja mt-7 max-w-full rounded-2xl" />
      )}
      {!vista && <p className="mt-7 text-lg">Este tipo de archivo se ve al descargarlo.</p>}
    </Pagina>
  );
}
