"use client";

import { useActionState, useState } from "react";
import { Campo, Formulario } from "@/components/formulario";
import { HORARIOS } from "@/features/accesos/validacion";
import { guardarFicha } from "./acciones";
import type { MiFicha } from "./datos";
import { Guardar } from "./formulario-perfil";
import { Opciones } from "./opciones";

/** Datos personales de un cliente. Solo el nombre es obligatorio. */
export function FormularioFicha({ nombre, ficha }: { nombre: string; ficha: MiFicha }) {
  const [estado, accion, guardando] = useActionState(guardarFicha, null);
  const [cambiado, setCambiado] = useState(false);
  const errores = estado?.errores ?? {};
  const campo = (id: "nif" | "nacido_en" | "telefono" | "email" | "direccion" | "contacto") => ({
    id,
    defaultValue: ficha[id] ?? "",
    error: errores[id],
  });

  return (
    <div onChange={() => setCambiado(true)}>
      <Formulario
        accion={(datos) => {
          setCambiado(false);
          accion(datos);
        }}
        estado={estado}
        className="mt-8 grid gap-8"
      >
        <fieldset className="grid gap-5">
          <legend className="mb-4 font-titulo text-2xl font-medium">Tus datos</legend>
          <Campo
            id="nombre"
            etiqueta="Nombre y apellidos"
            autoComplete="name"
            maxLength={200}
            defaultValue={nombre}
            error={errores.nombre}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <Campo
              {...campo("nif")}
              etiqueta={ficha.tipo === "juridica" ? "CIF de la empresa" : "DNI o NIE"}
              autoCapitalize="characters"
              maxLength={20}
              ayuda="Hace falta para presentar escritos."
            />
            <Campo
              {...campo("nacido_en")}
              etiqueta="Fecha de nacimiento"
              type="date"
              autoComplete="bday"
            />
            <Campo
              {...campo("telefono")}
              etiqueta="Teléfono"
              type="tel"
              autoComplete="tel"
              maxLength={40}
            />
            <Campo
              {...campo("email")}
              etiqueta="Correo para avisos"
              type="email"
              autoComplete="email"
              maxLength={254}
            />
          </div>
          <Campo
            {...campo("direccion")}
            etiqueta="Dirección"
            autoComplete="street-address"
            maxLength={300}
            ayuda="Para las notificaciones."
          />
          <Campo
            {...campo("contacto")}
            etiqueta="Otra persona a la que podamos llamar"
            maxLength={200}
            ayuda="Nombre y teléfono, si quieres."
          />
        </fieldset>
        <Opciones
          nombre="horario"
          titulo="¿Cuándo prefieres que te llamemos?"
          opciones={HORARIOS}
          actual={ficha.horario}
        />
        <Guardar
          guardando={guardando}
          guardado={!cambiado && Boolean(estado?.guardado)}
          error={errores.general}
        />
      </Formulario>
    </div>
  );
}
