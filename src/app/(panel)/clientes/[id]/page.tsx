import { Mail, Phone, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Cabecera } from "@/components/cabecera";
import { Foto } from "@/components/foto";
import { Pantalla } from "@/components/pantalla";
import { Button } from "@/components/ui/button";
import { HORARIOS, type Horario } from "@/features/accesos/validacion";
import { obtenerCliente } from "@/features/clientes/datos";
import { AvisoConflicto } from "@/features/clientes/aviso-conflicto";
import { buscarConflictos } from "@/features/clientes/conflictos";
import { resumenLlamada } from "@/features/clientes/llamada";
import { ResumenLlamada } from "@/features/clientes/resumen-llamada";
import { buscarDocumentos } from "@/features/documentos/datos";
import { Documentos } from "@/features/documentos/hojas";
import { CarpetaPequena } from "@/features/expedientes/carpetas";
import { listarExpedientes } from "@/features/expedientes/datos";
import { ApuntarLlamada } from "@/features/llamadas/ventana";
import { Volver } from "@/features/navegacion/volver";
import { cuentaDeCliente } from "@/features/perfiles/datos";
import { CANALES } from "@/features/personalizar/opciones";
import { formatearFecha } from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/servidor";

const leer = cache(async (id: string) => obtenerCliente(await crearClienteServidor(), id));

export async function generateMetadata({ params }: PageProps<"/clientes/[id]">): Promise<Metadata> {
  const cliente = await leer((await params).id);
  return { title: cliente?.nombre ?? "Cliente" };
}

const estados = { activo: "Cliente", potencial: "Cliente potencial", inactivo: "Cliente inactivo" };

export default async function ClientePage({ params }: PageProps<"/clientes/[id]">) {
  const cliente = await leer((await params).id);
  if (!cliente) notFound();

  const supabase = await crearClienteServidor();
  const [{ expedientes }, { documentos, total }, cuenta] = await Promise.all([
    listarExpedientes(supabase, { clienteId: cliente.id }),
    buscarDocumentos(supabase, { clienteId: cliente.id }),
    cuentaDeCliente(cliente.id),
  ]);
  const [asuntos, conflictos] = await Promise.all([
    resumenLlamada(supabase, expedientes),
    buscarConflictos(supabase, { clienteId: cliente.id, cliente: cliente.nombre }),
  ]);

  // La llamada se guarda en un asunto abierto; si no queda ninguno, en cualquiera de los suyos.
  const abiertos = expedientes.filter(({ estado }) => estado === "abierto");
  const paraLlamada = Object.fromEntries(
    (abiertos.length > 0 ? abiertos : expedientes).map(({ id, titulo }) => [id, titulo]),
  );

  const datos = [
    ["Correo", cliente.email],
    [cliente.tipo === "juridica" ? "CIF" : "NIF", cliente.nif],
    ["Dirección", cliente.direccion],
    ...(cliente.horario ? [["Prefiere que le llamen", HORARIOS[cliente.horario as Horario]]] : []),
    ...(cuenta?.avisar_por ? [["Prefiere que le avisen por", CANALES[cuenta.avisar_por]]] : []),
    ...(cuenta?.trato ? [["Quiere que le llamen", cuenta.trato]] : []),
    ...(cliente.nacido_en ? [["Nació el", formatearFecha(cliente.nacido_en)]] : []),
    ...(cliente.contacto ? [["También se puede llamar a", cliente.contacto]] : []),
    ["Llegó por", cliente.origen],
    [
      "Protección de datos",
      cliente.consentimiento_en
        ? `Firmada el ${formatearFecha(cliente.consentimiento_en)}`
        : "Falta la firma",
    ],
    [
      "Conflicto de intereses",
      cliente.conflicto_revisado_en
        ? `Revisado el ${formatearFecha(cliente.conflicto_revisado_en)}`
        : "Sin revisar",
    ],
  ];

  return (
    <Pantalla>
      <main
        id="contenido"
        tabIndex={-1}
        className="flex min-h-dvh flex-col outline-none lg:flex-row"
      >
        <section
          aria-label="Datos del cliente"
          className="noche px-5 pt-6 pb-12 text-white md:px-11 lg:w-[31%] lg:min-w-88 lg:pb-36"
        >
          <Cabecera oscura corta />
          <div className="mt-6 md:mt-8">
            <Volver
              nombre={cliente.nombre}
              padre={{ href: "/clientes", nombre: "Clientes" }}
              oscura
              rastro={false}
            />
          </div>
          {cuenta?.foto_en && (
            <Foto id={cuenta.id} nombre={cuenta.nombre} fotoEn={cuenta.foto_en} className="mt-6" />
          )}
          <h1 className="mt-3 font-titulo text-4xl leading-tight font-medium tracking-tight wrap-anywhere md:text-5xl">
            {cliente.nombre}
          </h1>
          <p className="mt-3 mb-7 text-lg text-[#d8dfeb]">
            {estados[cliente.estado]} desde el {formatearFecha(cliente.creado_en)}
          </p>
          {cliente.telefono ? (
            <Button asChild variant="oro" size="xl" className="w-full focus-visible:ring-white">
              <a href={`tel:${cliente.telefono.replace(/[^\d+]/g, "")}`}>
                <Phone aria-hidden className="size-5" />
                Llamar al {cliente.telefono}
              </a>
            </Button>
          ) : (
            cliente.email && (
              <Button asChild variant="oro" size="xl" className="w-full focus-visible:ring-white">
                <a href={`mailto:${cliente.email}`}>
                  <Mail aria-hidden className="size-5" />
                  Escribirle un correo
                </a>
              </Button>
            )
          )}
          {expedientes.length > 0 && (
            <div className="mt-3">
              <ApuntarLlamada
                expedientes={paraLlamada}
                className="flex h-13 w-full items-center justify-center gap-2.5 rounded-xl border border-white/50 px-5 text-lg outline-offset-3 outline-sidebar-ring hover:bg-white/10 focus-visible:outline-3"
              />
            </div>
          )}
          <dl className="mt-7">
            {datos.map(([nombre, valor]) => (
              <div key={nombre} className="border-t border-white/20 py-3.5">
                <dt className="text-[#c3cddc]">{nombre}</dt>
                <dd className="mt-0.5 text-lg wrap-anywhere">{valor ?? "Sin apuntar"}</dd>
              </div>
            ))}
          </dl>
          <Link
            href={`/clientes/${cliente.id}/editar`}
            className="mt-4 inline-flex h-12 items-center rounded-xl border border-white/50 px-5 text-lg outline-offset-3 outline-sidebar-ring hover:bg-white/10 focus-visible:outline-3"
          >
            Editar sus datos
          </Link>
        </section>
        <div className="min-w-0 flex-1 px-5 pt-9 pb-36 md:px-16">
          <div className="mb-6 max-w-3xl empty:hidden">
            <AvisoConflicto conflictos={conflictos}>
              {cliente.conflicto_revisado_en
                ? `Se revisó el ${formatearFecha(cliente.conflicto_revisado_en)}.`
                : "Solo se comparan los nombres. Cuando lo compruebes, apunta la fecha en «Editar sus datos»."}
            </AvisoConflicto>
          </div>
          <section
            aria-labelledby="llamada"
            className="aviso max-w-3xl rounded-[1.625rem] p-6 md:p-8"
          >
            <h2 id="llamada" className="font-titulo text-2xl font-medium">
              Resumen para la llamada
            </h2>
            <ResumenLlamada asuntos={asuntos} />
            <h2 className="mt-8 font-titulo text-2xl font-medium">Antes de llamar</h2>
            <p className="mt-3 max-w-prose text-xl leading-relaxed whitespace-pre-line wrap-anywhere">
              {cliente.notas ?? "Apunta aquí a qué hora prefiere hablar o qué le preocupa."}
            </p>
          </section>
          <section className="mt-10 max-w-3xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-titulo text-2xl font-medium">Sus asuntos</h2>
              <Link
                href={`/expedientes/nuevo?cliente=${cliente.id}`}
                className="tinta flex h-12 items-center gap-2 rounded-[0.875rem] px-5 font-medium outline-offset-3 focus-visible:outline-3"
              >
                <Plus aria-hidden className="size-5" />
                Nuevo expediente
              </Link>
            </div>
            {expedientes.length > 0 ? (
              <ul className="mt-5 grid gap-5 md:grid-cols-2">
                {expedientes.map((expediente) => (
                  <li key={expediente.id}>
                    <CarpetaPequena expediente={expediente} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-lg text-muted-foreground">Todavía no tiene expedientes.</p>
            )}
          </section>
          <section className="mt-12 max-w-3xl">
            <h2 className="mb-5 font-titulo text-2xl font-medium">Sus documentos</h2>
            <Documentos documentos={documentos} total={total} clienteId={cliente.id} />
          </section>
        </div>
      </main>
    </Pantalla>
  );
}
