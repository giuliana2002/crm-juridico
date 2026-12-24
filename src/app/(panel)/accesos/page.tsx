import { Phone } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Pagina } from "@/components/pagina";
import { Button } from "@/components/ui/button";
import { obtenerPerfil } from "@/features/acceso/perfil";
import { aceptar, anular, cambiarAcceso, rechazar, renovar } from "@/features/accesos/acciones";
import { BotonAcceso } from "@/features/accesos/boton-acceso";
import { CodigoNuevo } from "@/features/accesos/codigo-nuevo";
import {
  leerAccesos,
  type Invitacion,
  type Persona,
  type Solicitud,
} from "@/features/accesos/datos";
import { FormularioInvitar } from "@/features/accesos/formulario-invitar";
import { estadoInvitacion, HORARIOS, PAPELES, type Horario } from "@/features/accesos/validacion";
import { Ajustes } from "@/features/personalizar/ajustes";
import { formatearFecha } from "@/lib/fechas";

export const metadata: Metadata = { title: "Quién puede entrar" };

const TITULO = "font-titulo text-2xl font-medium";
const FILA = "flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-t py-4";

export default async function AccesosPage() {
  const perfil = await obtenerPerfil();
  if (perfil.papel !== "administracion") redirect("/");
  const { pendientes, rechazadas, invitaciones, personas, fichas } = await leerAccesos();

  return (
    <Pagina titulo="Quién puede entrar" oscura>
      <Ajustes papel={perfil.papel} />
      <CodigoNuevo>
        <div className="hoja grid gap-x-12 gap-y-10 rounded-[1.75rem] p-5 text-foreground md:p-8 lg:grid-cols-[1.5fr_1fr]">
          <div className="grid content-start gap-10">
            <section aria-labelledby="esperan">
              <h2 id="esperan" className={TITULO}>
                Esperan tu respuesta
              </h2>
              {pendientes.length === 0 ? (
                <p className="mt-3 text-lg text-muted-foreground">
                  Nadie por ahora. Las solicitudes de la web aparecen aquí.
                </p>
              ) : (
                <ul className="mt-3">
                  {pendientes.map((solicitud) => (
                    <Pendiente key={solicitud.id} solicitud={solicitud} />
                  ))}
                </ul>
              )}
              {rechazadas.length > 0 && (
                <details className="despliega mt-4">
                  <summary className="w-fit cursor-pointer rounded-lg py-2 text-lg font-medium outline-offset-3 focus-visible:outline-3">
                    Rechazadas
                  </summary>
                  <ul className="mt-2">
                    {rechazadas.map(({ id, nombre, papel }) => (
                      <li key={id} className={FILA}>
                        <Quien nombre={nombre} detalle={PAPELES[papel]} />
                        <BotonAcceso accion={rechazar.bind(null, id, true)} nombre={nombre}>
                          Deshacer
                        </BotonAcceso>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </section>
            <section aria-labelledby="personas">
              <h2 id="personas" className={TITULO}>
                Tienen cuenta
              </h2>
              <ul className="mt-3">
                {personas.map((persona) => (
                  <Cuenta key={persona.id} persona={persona} propia={persona.id === perfil.id} />
                ))}
              </ul>
            </section>
          </div>
          <div className="grid content-start gap-10">
            <section aria-labelledby="invitar">
              <h2 id="invitar" className={TITULO}>
                Invitar con un código
              </h2>
              <p className="mt-2 text-muted-foreground">
                Quien lo recibe crea su cuenta sin tener que pedirlo.
              </p>
              <FormularioInvitar fichas={fichas} />
            </section>
            {invitaciones.length > 0 && (
              <section aria-labelledby="codigos">
                <h2 id="codigos" className={TITULO}>
                  Códigos creados
                </h2>
                <ul className="mt-3">
                  {invitaciones.map((invitacion) => (
                    <Codigo key={invitacion.id} invitacion={invitacion} />
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </CodigoNuevo>
    </Pagina>
  );
}

function Quien({ nombre, detalle }: { nombre: string; detalle: string }) {
  return (
    <div className="min-w-0">
      <p className="text-lg font-semibold wrap-anywhere">{nombre}</p>
      <p className="text-muted-foreground">{detalle}</p>
    </div>
  );
}

function Pendiente({ solicitud }: { solicitud: Solicitud }) {
  const { id, papel, nombre, telefono, correo, colegiacion, motivo, horario, creado_en } =
    solicitud;
  return (
    <li className="border-t py-5">
      <p className="text-xl font-semibold wrap-anywhere">{nombre}</p>
      <p className="text-muted-foreground">
        {papel === "cliente"
          ? "Pide ayuda"
          : `Quiere entrar como abogado, colegiación ${colegiacion}`}
        . Lo pidió el {formatearFecha(creado_en)}.
      </p>
      {motivo && <p className="mt-3 max-w-[60ch] text-lg wrap-anywhere">{motivo}</p>}
      {correo && <p className="mt-3 text-lg wrap-anywhere">{correo}</p>}
      {horario && horario !== "cualquiera" && (
        <p className="mt-3">Prefiere que le llames {HORARIOS[horario as Horario].toLowerCase()}.</p>
      )}
      <div className="mt-4 flex flex-wrap gap-3">
        {telefono && (
          <Button asChild variant="oro" size="xl" className="h-12 px-5 text-base">
            <a href={`tel:${telefono.replace(/[^\d+]/g, "")}`}>
              <Phone aria-hidden />
              Llamar al {telefono}
            </a>
          </Button>
        )}
        <BotonAcceso accion={aceptar.bind(null, id)} nombre={nombre} principal>
          Aceptar
        </BotonAcceso>
        <BotonAcceso accion={rechazar.bind(null, id, false)} nombre={nombre}>
          Rechazar
        </BotonAcceso>
      </div>
    </li>
  );
}

function Cuenta({ persona, propia }: { persona: Persona; propia: boolean }) {
  const { id, nombre, papel, activo } = persona;
  return (
    <li className={FILA}>
      <Quien
        nombre={propia ? `${nombre} (tú)` : nombre}
        detalle={activo ? PAPELES[papel] : `${PAPELES[papel]}, sin acceso`}
      />
      {!propia && (
        <BotonAcceso accion={cambiarAcceso.bind(null, id, !activo)} nombre={nombre}>
          {activo ? "Quitar acceso" : "Devolver acceso"}
        </BotonAcceso>
      )}
    </li>
  );
}

function Codigo({ invitacion }: { invitacion: Invitacion }) {
  const { id, nombre, papel, caduca_en } = invitacion;
  const estado = estadoInvitacion(invitacion);
  const detalle = {
    usada: "ya tiene cuenta",
    anulada: "código anulado",
    caducada: `caducó el ${formatearFecha(caduca_en)}`,
    vigente: `caduca el ${formatearFecha(caduca_en)}`,
  }[estado];
  return (
    <li className={FILA}>
      <Quien nombre={nombre} detalle={`${PAPELES[papel]}, ${detalle}`} />
      {estado !== "usada" && (
        <div className="flex flex-wrap gap-2">
          <BotonAcceso accion={renovar.bind(null, id)} nombre={nombre}>
            Crear otro
          </BotonAcceso>
          {estado === "vigente" && (
            <BotonAcceso accion={anular.bind(null, id)} nombre={nombre}>
              Anular
            </BotonAcceso>
          )}
        </div>
      )}
    </li>
  );
}
