import type { Metadata } from "next";
import { Buscador } from "@/components/buscador";
import { leerPagina, Paginacion, primero } from "@/components/paginacion";
import { Pagina } from "@/components/pagina";
import { buscarDocumentos, DOCUMENTOS_POR_PAGINA } from "@/features/documentos/datos";
import { Hojas } from "@/features/documentos/hojas";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export const metadata: Metadata = { title: "Documentos" };

export default async function DocumentosPage({ searchParams }: PageProps<"/documentos">) {
  const parametros = await searchParams;
  const texto = primero(parametros.q).slice(0, 200);
  const pagina = leerPagina(parametros.pagina);
  const { documentos, total } = await buscarDocumentos(await crearClienteServidor(), {
    texto,
    pagina: pagina - 1,
  });

  return (
    <Pagina titulo="Documentos">
      <Buscador
        ruta="/documentos"
        etiqueta="¿Qué documento buscas?"
        ejemplo="Archivo, cliente o expediente"
        texto={texto}
      />
      <p role="status" className="mt-6 mb-5 text-muted-foreground">
        {total === 1 ? "1 documento" : `${total} documentos`}
      </p>
      {documentos.length > 0 ? (
        <Hojas documentos={documentos} origen />
      ) : (
        <p className="max-w-prose text-lg">
          {texto
            ? `Nada coincide con «${texto}». Prueba con el nombre del cliente.`
            : "Todavía no hay documentos. Súbelos desde la ficha de un cliente o desde un expediente."}
        </p>
      )}
      <Paginacion
        ruta="/documentos"
        parametros={texto ? { q: texto } : {}}
        pagina={pagina}
        paginas={Math.ceil(total / DOCUMENTOS_POR_PAGINA)}
      />
    </Pagina>
  );
}
