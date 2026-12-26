/**
 * Crea o restaura los datos ficticios. Se puede ejecutar tantas veces como haga falta.
 * Uso: npm run datos-demo            (lee .env.local)
 *      npm run datos-demo -- .env.x  (lee otro archivo)
 */
import { createClient } from "@supabase/supabase-js";
import { hoy, sumarDias } from "../src/lib/fechas.ts";
import { crearPdf } from "./pdf-demo.ts";

process.loadEnvFile(process.argv[2] ?? ".env.local");

function leer(nombre: string): string {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta ${nombre} en el archivo de entorno.`);
  return valor;
}

const contrasena = leer("DEMO_PASSWORD");
const supabase = createClient(leer("NEXT_PUBLIC_SUPABASE_URL"), leer("SUPABASE_SECRET_KEY"), {
  auth: { persistSession: false, autoRefreshToken: false },
});

const despachos = [
  { id: "a0000000-0000-4000-8000-000000000001", nombre: "Robledo y Asociados", recibe_solicitudes: true,
    color: "noche", logo_en: null, saludo: "Estamos contigo. Aquí verás cómo va tu asunto." },
  // Solo sirve para comprobar que los despachos no se ven entre sí.
  { id: "b0000000-0000-4000-8000-000000000001", nombre: "Bufete Marazul", recibe_solicitudes: false, color: "bosque", logo_en: null, saludo: null },
];

const usuarios = [
  { email: "demo@example.com", nombre: "Lucía Robledo", despacho_id: despachos[0].id, papel: "administracion",
    telefono: "600 000 100", colegiacion: "Colegio de Madrid, 000014", especialidad: "Laboral y despidos",
    presentacion: "Te explico cada paso sin palabras raras.",
  },
  { email: "otro@example.com", nombre: "Andrés Marazul", despacho_id: despachos[1].id, papel: "administracion" },
  { email: "abogado@example.com", nombre: "Daniel Ortiz Lara", despacho_id: despachos[0].id, papel: "abogado",
    telefono: "600 000 101", colegiacion: "Colegio de Madrid, 000022", especialidad: "Familia y alquileres",
    presentacion: "Primero escucho, luego te digo qué se puede hacer.",
  },
  // La cuenta de Elena Prieto, la primera clienta de la lista.
  {
    email: "cliente@example.com", nombre: "Elena Prieto Sanz", despacho_id: despachos[0].id,
    papel: "cliente", cliente_id: "c0000000-0000-4000-8000-000000000001",
  },
];

// Personas que esperan respuesta en «Quién puede entrar».
const solicitudes = [
  {
    papel: "cliente", nombre: "Nuria Vidal Ramos", telefono: "600 000 201", horario: "tarde",
    motivo: "Me han despedido y no entiendo la carta.", correo: null, colegiacion: null, dias: 0,
  },
  {
    papel: "cliente", nombre: "Tomás Gil Vera", telefono: "600 000 202", horario: "manana",
    motivo: "Quiero revisar el contrato de alquiler antes de firmarlo.", correo: null, colegiacion: null, dias: -1,
  },
  {
    papel: "abogado", nombre: "Marcos Rey Soler", telefono: null, horario: null, motivo: null,
    correo: "marcos.rey@ejemplo.test", colegiacion: "000027", dias: -2,
  },
].map(({ dias, ...solicitud }, posicion) => ({
  id: `50000000-0000-4000-8000-${String(posicion + 1).padStart(12, "0")}`,
  despacho_id: despachos[0].id,
  estado: "pendiente",
  respondida_en: null,
  respondida_por: null,
  creado_en: new Date(Date.now() + dias * 86_400_000).toISOString(),
  ...solicitud,
}));

// Personas inventadas. Los correos acaban en `.test`, un dominio que no puede existir.
const clientes = [
  {
    nombre: "Elena Prieto Sanz", nif: "00000014Z", telefono: "600 000 141",
    email: "elena.prieto@ejemplo.test", direccion: "Calle Inventada 88, Madrid",
    origen: "Recomendación de Marta Iglesias",
    consentimiento_en: "2026-09-24", conflicto_revisado_en: "2026-09-24",
    notas: "Mejor por la tarde, a partir de las cinco. Está nerviosa por el juicio: explícale los pasos sin tecnicismos.",
  },
  {
    nombre: "Marta Iglesias Roca", nif: "00000015S", telefono: "600 000 152",
    email: "marta.iglesias@ejemplo.test", direccion: "Avenida Imaginaria 5, Getafe",
    origen: "Página web", consentimiento_en: "2026-06-11", conflicto_revisado_en: "2026-06-11",
    notas: "Prefiere el correo. Los acuerdos sobre los niños, siempre por escrito.",
  },
  {
    nombre: "Óscar Núñez Peña", nif: "00000016Q", telefono: "600 000 163",
    email: "oscar.nunez@ejemplo.test", direccion: "Plaza Ficticia 3, Alcorcón",
    origen: "Guardia", consentimiento_en: "2026-10-02", conflicto_revisado_en: "2026-10-02",
    notas: "Trabaja de noche: no llamar antes de las doce.",
  },
  {
    tipo: "juridica", nombre: "Talleres Quimera SL", nif: "B00000000", telefono: "910 000 174",
    email: "administracion@quimera.test", direccion: "Polígono Inexistente, nave 7, Leganés",
    origen: "Clienta anterior", consentimiento_en: "2026-03-18", conflicto_revisado_en: "2026-03-18",
    notas: "Hablar con Rosa, de administración. Las facturas, a su correo.",
  },
  {
    nombre: "Iñaki Goñi Lasa", nif: "00000017V", telefono: "600 000 185",
    email: "inaki.goni@ejemplo.test", origen: "Página web", estado: "potencial",
    notas: "Pregunta por la fianza de un alquiler. Pendiente de enviarnos el contrato.",
  },
  {
    nombre: "Carmen Vidal Otero", nif: "00000018H", telefono: "600 000 196",
    email: "carmen.vidal@ejemplo.test", direccion: "Calle Supuesta 21, Madrid",
    origen: "Recomendación de Óscar Núñez", estado: "inactivo",
    consentimiento_en: "2025-01-15", conflicto_revisado_en: "2025-01-15",
  },
  {
    nombre: "Ana Belén Ruiz Soto", nif: "00000019L", telefono: "600 000 207",
    email: "ana.ruiz@ejemplo.test", direccion: "Calle Quimérica 14, Madrid",
    origen: "Página web", consentimiento_en: "2026-09-02", conflicto_revisado_en: "2026-09-02",
    notas: "Contesta mejor por correo. Trabaja en turnos.",
  },
  {
    nombre: "Hassan El Amrani", nif: "00000020C", telefono: "600 000 218",
    email: "hassan.elamrani@ejemplo.test", direccion: "Avenida Ilusoria 40, Parla",
    origen: "Recomendación de un compañero", consentimiento_en: "2026-07-15", conflicto_revisado_en: "2026-07-15",
    notas: "Prefiere que le expliquemos los escritos antes de firmarlos.",
  },
  {
    nombre: "Lucas Ferrer Mira", nif: "00000021K", telefono: "600 000 229",
    email: "lucas.ferrer@ejemplo.test", direccion: "Calle Supuesta 9, Madrid",
    origen: "Recomendación de Elena Prieto", consentimiento_en: "2026-11-10", conflicto_revisado_en: "2026-11-10",
  },
  {
    nombre: "Pilar Otero Campos", nif: "00000022E", telefono: "600 000 230",
    email: "pilar.otero@ejemplo.test", direccion: "Paseo Imaginario 2, Pinto",
    origen: "Clienta anterior", consentimiento_en: "2026-05-20", conflicto_revisado_en: "2026-05-20",
    notas: "Oye mal por teléfono: hablar despacio o escribirle.",
  },
  {
    tipo: "juridica", nombre: "Panadería Espejismo SL", nif: "B00000018", telefono: "910 000 241",
    email: "hola@espejismo.test", direccion: "Calle Inventada 31, Getafe",
    origen: "Recomendación de Talleres Quimera", consentimiento_en: "2026-08-27", conflicto_revisado_en: "2026-08-27",
    notas: "Pregunta siempre por Tomás. Por la mañana está en el obrador.",
  },
  {
    tipo: "juridica", nombre: "Comunidad Calle Ficticia 12", nif: "H00000026", telefono: "910 000 252",
    email: "administracion@ficticia12.test", direccion: "Calle Ficticia 12, Madrid",
    origen: "Administrador de fincas", consentimiento_en: "2026-04-09", conflicto_revisado_en: "2026-04-09",
    notas: "Las decisiones pasan por la junta. La presidenta es Nieves.",
  },
].map((cliente, posicion) => ({
  id: `c0000000-0000-4000-8000-${String(posicion + 1).padStart(12, "0")}`,
  despacho_id: despachos[0].id,
  tipo: "fisica",
  estado: "activo",
  direccion: null,
  notas: null,
  consentimiento_en: null,
  conflicto_revisado_en: null,
  creado_en: cliente.consentimiento_en ?? "2026-12-21",
  ...cliente,
}));

// El primero es el que se abre al entrar en Expedientes. La referencia la pone la base de datos.
const expedientes = [
  {
    cliente: 1, titulo: "Despido de Elena Prieto", materia: "laboral", fase: "juicio",
    abierto_en: "2026-09-24", procedimiento: "Despido disciplinario",
    descripcion: "A Elena la despidieron por bajo rendimiento el 24 de septiembre, tras nueve años en la empresa. La carta no concreta ningún hecho. Pedimos que el despido se declare improcedente.",
    pretension: "Readmisión o 18.900 €", contrario: "Distribuciones Inventadas SL",
    juzgado: "Social n.º 99 de Madrid", autos: "912/2026", honorarios: "1.500 €, 400 € cobrados",
    actuaciones: [
      ["nota", "2026-09-24", "Primera visita. Trae la carta de despido y las nóminas de 2026."],
      ["reunion", "2026-10-08", "Acto de conciliación, sin acuerdo."],
      ["escrito", "2026-10-15", "Presentada la demanda por despido."],
      ["correo", "2026-10-29", "El juzgado admite la demanda y señala juicio para el 3 de febrero a las 10:00."],
      ["llamada", "2026-12-21", "Elena pregunta por el juicio. Le confirmo el día y la hora. Nos falta su evaluación de 2025."],
    ],
  },
  {
    cliente: 2, titulo: "Divorcio de Marta Iglesias", materia: "familia", fase: "demanda",
    abierto_en: "2026-06-11", procedimiento: "Divorcio contencioso",
    descripcion: "Marta quiere divorciarse y mantener la custodia compartida de sus dos hijos. No hay acuerdo sobre el uso de la vivienda.",
    pretension: "Custodia compartida y uso de la vivienda", juzgado: "Familia n.º 99 de Getafe",
    autos: "640/2026",
    actuaciones: [
      ["reunion", "2026-06-11", "Primera reunión. Quiere intentar un acuerdo antes de demandar."],
      ["correo", "2026-09-03", "La otra parte rechaza la propuesta de convenio."],
      ["escrito", "2026-11-19", "Presentada la demanda de divorcio."],
    ],
  },
  {
    cliente: 4, titulo: "Facturas impagadas de Talleres Quimera", materia: "civil", fase: "reclamacion",
    abierto_en: "2026-10-20", procedimiento: "Reclamación de cantidad",
    descripcion: "Un cliente del taller debe tres facturas de reparación de furgonetas. Reconoce la deuda, pero no paga.",
    pretension: "7.420 € más intereses", contrario: "Transportes Imaginarios SL",
    actuaciones: [
      ["escrito", "2026-11-03", "Enviado un burofax con las tres facturas."],
      ["llamada", "2026-12-16", "Rosa confirma que siguen sin pagar. Preparamos el monitorio."],
    ],
  },
  {
    cliente: 3, titulo: "Alcoholemia de Óscar Núñez", materia: "penal", fase: "estudio",
    abierto_en: "2026-10-02", procedimiento: "Juicio rápido",
    descripcion: "Control de alcoholemia al volver del trabajo. Asistencia en comisaría durante la guardia.",
    actuaciones: [["nota", "2026-10-02", "Asistencia en la guardia. Pendiente de recibir el atestado."]],
  },
  {
    cliente: 6, titulo: "Herencia de Carmen Vidal", materia: "civil", fase: "sentencia",
    estado: "cerrado", abierto_en: "2025-01-15", procedimiento: "División de herencia",
    descripcion: "Reparto de la herencia de su padre entre tres hermanos.",
    actuaciones: [["escrito", "2025-11-28", "Sentencia firme. Entregada la copia a Carmen."]],
  },
  {
    cliente: 7, titulo: "Reducción de jornada de Ana Belén Ruiz", materia: "laboral", fase: "demanda",
    abierto_en: "2026-09-02", procedimiento: "Conciliación de la vida familiar",
    descripcion: "La empresa le niega el horario de mañana que pidió para cuidar de su hija.",
    pretension: "Turno fijo de mañana", contrario: "Almacenes Fantasía SA",
    juzgado: "Social n.º 98 de Madrid", autos: "871/2026",
    actuaciones: [
      ["nota", "2026-09-02", "Trae la solicitud y la negativa de la empresa."],
      ["escrito", "2026-10-01", "Presentada la demanda de conciliación."],
      ["llamada", "2026-12-15", "Le explico que falta el certificado del colegio."],
    ],
  },
  {
    cliente: 8, titulo: "Horas extra de Hassan El Amrani", materia: "laboral", fase: "reclamacion",
    abierto_en: "2026-07-15", procedimiento: "Reclamación de cantidad",
    descripcion: "Un año de horas extra sin pagar en una obra. Guarda los partes de trabajo.",
    pretension: "4.360 €", contrario: "Construcciones Humo SL",
    actuaciones: [
      ["reunion", "2026-07-15", "Repasamos los partes de trabajo mes a mes."],
      ["escrito", "2026-12-04", "Presentada la papeleta de conciliación."],
    ],
  },
  {
    cliente: 9, titulo: "Fianza del piso de Lucas Ferrer", materia: "civil", fase: "reclamacion",
    abierto_en: "2026-11-10", procedimiento: "Juicio verbal",
    descripcion: "El casero no devuelve la fianza y alega desperfectos que ya estaban al entrar.",
    pretension: "1.800 €", contrario: "Propietario del piso",
    actuaciones: [
      ["nota", "2026-11-10", "Tiene fotos del día en que entró."],
      ["correo", "2026-12-09", "El casero ofrece devolver la mitad. Lucas no acepta."],
    ],
  },
  {
    cliente: 10, titulo: "Recurso de dependencia de Pilar Otero", materia: "administrativo", fase: "reclamacion",
    abierto_en: "2026-05-20", procedimiento: "Recurso de alzada",
    descripcion: "Le han reconocido un grado menor del que indican los informes médicos.",
    pretension: "Grado II de dependencia",
    actuaciones: [
      ["escrito", "2026-06-12", "Presentado el recurso de alzada."],
      ["llamada", "2026-12-11", "Pregunta si ya han contestado. Todavía no."],
    ],
  },
  {
    cliente: 11, titulo: "Alquiler del local de Panadería Espejismo", materia: "civil", fase: "estudio",
    abierto_en: "2026-08-27", procedimiento: "Renovación del arrendamiento",
    descripcion: "La propiedad quiere subir la renta un 40 % al renovar el contrato.",
    pretension: "Renovar con la renta actual", contrario: "Inmuebles Niebla SL",
    actuaciones: [
      ["reunion", "2026-08-27", "Revisamos el contrato. La cláusula de renovación es confusa."],
    ],
  },
  {
    cliente: 12, titulo: "Filtraciones de la Comunidad Calle Ficticia", materia: "civil", fase: "juicio",
    abierto_en: "2026-04-09", procedimiento: "Juicio ordinario",
    descripcion: "Humedades en el garaje desde la obra de la cubierta. La constructora no responde.",
    pretension: "Reparación o 32.000 €", contrario: "Cubiertas Espejo SL",
    juzgado: "Primera Instancia n.º 199 de Madrid", autos: "455/2026",
    actuaciones: [
      ["reunion", "2026-04-09", "La junta aprueba demandar a la constructora."],
      ["escrito", "2026-06-30", "Presentada la demanda con el informe del perito."],
      ["correo", "2026-11-24", "Señalado el juicio para el 9 de marzo a las 11:30."],
    ],
  },
  {
    cliente: 12, titulo: "Cuotas impagadas del 3.º B", materia: "civil", fase: "demanda",
    abierto_en: "2026-09-17", procedimiento: "Juicio monitorio",
    descripcion: "Un vecino debe catorce meses de comunidad.",
    pretension: "1.540 €", contrario: "Propietario del 3.º B",
    juzgado: "Primera Instancia n.º 198 de Madrid", autos: "1020/2026",
    actuaciones: [
      ["escrito", "2026-10-22", "Presentada la petición de monitorio."],
    ],
  },
  {
    cliente: 2, titulo: "Pensión de los hijos de Marta Iglesias", materia: "familia", fase: "estudio",
    abierto_en: "2026-12-02", procedimiento: "Medidas provisionales",
    descripcion: "Mientras dura el divorcio, el padre no paga la mitad de los gastos de los niños.",
    pretension: "450 € al mes",
    actuaciones: [
      ["nota", "2026-12-02", "Marta va a reunir los recibos del comedor y del dentista."],
    ],
  },
  {
    cliente: 4, titulo: "Despido en Talleres Quimera", materia: "laboral", fase: "reclamacion",
    abierto_en: "2026-11-30", procedimiento: "Conciliación previa",
    descripcion: "Un mecánico despedido reclama contra el taller. Defendemos a la empresa.",
    pretension: "Que se declare procedente", contrario: "Antiguo mecánico del taller",
    actuaciones: [
      ["reunion", "2026-11-30", "Rosa nos entrega los avisos que le dieron por escrito."],
    ],
  },
  {
    cliente: 1, titulo: "Paro de Elena Prieto", materia: "administrativo", fase: "sentencia",
    estado: "cerrado", abierto_en: "2026-09-28", procedimiento: "Reclamación previa",
    descripcion: "Le denegaron la prestación por un error en el certificado de empresa.",
    pretension: "Reconocimiento de la prestación",
    actuaciones: [
      ["correo", "2026-11-05", "Reconocen la prestación. Asunto terminado."],
    ],
  },
  {
    cliente: 8, titulo: "Permiso de residencia de Hassan El Amrani", materia: "administrativo", fase: "sentencia",
    estado: "cerrado", abierto_en: "2026-02-10", procedimiento: "Renovación",
    descripcion: "Renovación de la autorización de residencia y trabajo.",
    actuaciones: [
      ["correo", "2026-05-06", "Concedida la renovación."],
    ],
  },
  {
    cliente: 3, titulo: "Multa de tráfico de Óscar Núñez", materia: "administrativo", fase: "reclamacion",
    estado: "archivado", abierto_en: "2025-10-08", procedimiento: "Alegaciones",
    descripcion: "Sanción por exceso de velocidad con una foto en la que no se lee la matrícula.",
    actuaciones: [
      ["nota", "2025-12-19", "Óscar prefiere pagar y no seguir."],
    ],
  },
  {
    cliente: 10, titulo: "Testamento de Pilar Otero", materia: "familia", fase: "estudio",
    estado: "archivado", abierto_en: "2025-03-04", procedimiento: "Asesoramiento",
    descripcion: "Quería cambiar el testamento. Lo dejó para más adelante.",
    actuaciones: [
      ["reunion", "2025-03-04", "Le explicamos las opciones."],
    ],
  },
].map(({ cliente, actuaciones, ...expediente }, posicion) => ({
  fila: {
    id: `e0000000-0000-4000-8000-${String(posicion + 1).padStart(12, "0")}`,
    despacho_id: despachos[0].id,
    cliente_id: clientes[cliente - 1].id,
    estado: "abierto",
    pretension: null,
    contrario: null,
    juzgado: null,
    autos: null,
    honorarios: null,
    ...expediente,
  },
  actuaciones: actuaciones.map(([tipo, fecha, texto], orden) => ({
    id: `d0000000-0000-4000-8000-${String((posicion + 1) * 100 + orden).padStart(12, "0")}`,
    despacho_id: despachos[0].id,
    expediente_id: `e0000000-0000-4000-8000-${String(posicion + 1).padStart(12, "0")}`,
    tipo,
    fecha,
    texto,
  })),
}));

const documentos = [
  {
    expediente: 1, nombre: "Carta de despido.pdf", creado_en: "2026-09-24T17:30:00Z",
    texto: [
      "Distribuciones Inventadas SL. Getafe, 24 de septiembre de 2026.",
      "Estimada Elena: le comunicamos que la empresa ha decidido extinguir su contrato por bajo rendimiento, con efectos desde el día de hoy.",
      "Tiene a su disposición la liquidación de haberes en las oficinas de la empresa.",
    ],
  },
  {
    expediente: 1, nombre: "Nóminas 2026.pdf", creado_en: "2026-09-24T17:35:00Z",
    texto: [
      "Trabajadora: Elena Prieto Sanz. Categoría: administrativa. Antigüedad: 2 de mayo de 2017.",
      "Salario bruto mensual, con pagas extra incluidas: 1.850,00 euros. Enero a agosto de 2026.",
    ],
  },
  {
    expediente: 1, nombre: "Demanda por despido.pdf", creado_en: "2026-10-15T09:10:00Z",
    texto: [
      "Al Juzgado de lo Social de Madrid.",
      "Elena Prieto Sanz, asistida por la letrada Lucía Robledo, presenta demanda por despido contra Distribuciones Inventadas SL.",
      "Solicita que el despido se declare improcedente, con readmisión o indemnización de 18.900 euros.",
    ],
  },
  {
    expediente: 1, nombre: "Decreto de admisión.pdf", creado_en: "2026-10-29T12:00:00Z",
    texto: [
      "Juzgado de lo Social número 99 de Madrid. Autos 912/2026.",
      "Se admite a trámite la demanda. Se señala el acto del juicio para el 3 de febrero de 2027 a las 10:00 horas, en la sala 4.",
    ],
  },
  {
    expediente: 2, nombre: "Demanda de divorcio.pdf", creado_en: "2026-11-19T10:20:00Z",
    texto: [
      "Marta Iglesias Roca presenta demanda de divorcio y solicita la custodia compartida de sus dos hijos y el uso de la vivienda familiar.",
    ],
  },
  {
    expediente: 3, nombre: "Burofax a Transportes Imaginarios.pdf", creado_en: "2026-11-03T11:45:00Z",
    texto: [
      "Talleres Quimera SL reclama el pago de tres facturas de reparación, por un total de 7.420 euros, en un plazo de diez días.",
    ],
  },
  {
    cliente: 5, nombre: "Correo de Iñaki sobre la fianza.pdf", creado_en: "2026-12-21T16:05:00Z",
    texto: ["Buenos días. Dejé el piso hace dos meses y el casero no me devuelve la fianza. ¿Podrían ayudarme?"],
  },
  {
    expediente: 6, nombre: "Solicitud de horario.pdf", creado_en: "2026-09-02T09:00:00Z",
    texto: ["Ana Belén Ruiz Soto solicita a Almacenes Fantasía SA el turno fijo de mañana para atender a su hija."],
  },
  {
    expediente: 6, nombre: "Respuesta de la empresa.pdf", creado_en: "2026-09-02T09:05:00Z",
    texto: ["Almacenes Fantasía SA deniega el cambio de turno por motivos de organización, sin más explicación."],
  },
  {
    expediente: 6, nombre: "Demanda de conciliación.pdf", creado_en: "2026-10-01T10:30:00Z",
    texto: ["Ana Belén Ruiz Soto pide que se reconozca su derecho a trabajar en turno fijo de mañana."],
  },
  {
    expediente: 7, nombre: "Partes de trabajo.pdf", creado_en: "2026-07-15T16:10:00Z",
    texto: ["Resumen de horas de Hassan El Amrani: 218 horas extra entre julio de 2025 y junio de 2026."],
  },
  {
    expediente: 7, nombre: "Papeleta de conciliación.pdf", creado_en: "2026-12-04T09:40:00Z",
    texto: ["Hassan El Amrani reclama 4.360 euros a Construcciones Humo SL por horas extra no pagadas."],
  },
  {
    expediente: 8, nombre: "Contrato de alquiler de Lucas.pdf", creado_en: "2026-11-10T17:00:00Z",
    texto: ["Contrato de arrendamiento de vivienda. Renta de 900 euros al mes y fianza de 1.800 euros."],
  },
  {
    expediente: 8, nombre: "Oferta del casero.pdf", creado_en: "2026-12-09T12:15:00Z",
    texto: ["El propietario ofrece devolver 900 euros y dar el asunto por terminado."],
  },
  {
    expediente: 9, nombre: "Resolución de dependencia.pdf", creado_en: "2026-05-20T11:00:00Z",
    texto: ["Se reconoce a Pilar Otero Campos el grado I de dependencia. Contra esta resolución cabe recurso de alzada."],
  },
  {
    expediente: 9, nombre: "Recurso de alzada.pdf", creado_en: "2026-06-12T13:20:00Z",
    texto: ["Pilar Otero Campos solicita el grado II, según los informes médicos que acompaña."],
  },
  {
    expediente: 10, nombre: "Contrato del local.pdf", creado_en: "2026-08-27T10:00:00Z",
    texto: ["Arrendamiento de local de negocio en la calle Inventada 31, Getafe. Duración de cinco años, prorrogable."],
  },
  {
    expediente: 11, nombre: "Informe del perito.pdf", creado_en: "2026-06-30T09:00:00Z",
    texto: ["Las humedades del garaje se deben a una impermeabilización incompleta de la cubierta. Reparación estimada: 32.000 euros."],
  },
  {
    expediente: 11, nombre: "Acta de la junta.pdf", creado_en: "2026-04-09T19:30:00Z",
    texto: ["La junta de propietarios de la calle Ficticia 12 acuerda por mayoría demandar a Cubiertas Espejo SL."],
  },
  {
    expediente: 11, nombre: "Citación a juicio.pdf", creado_en: "2026-11-24T10:45:00Z",
    texto: ["Autos 455/2026. Se señala el juicio para el 9 de marzo de 2027 a las 11:30 horas."],
  },
  {
    expediente: 12, nombre: "Certificado de la deuda.pdf", creado_en: "2026-10-22T09:15:00Z",
    texto: ["El propietario del 3.º B debe catorce mensualidades, por un total de 1.540 euros."],
  },
  {
    expediente: 14, nombre: "Avisos al trabajador.pdf", creado_en: "2026-11-30T12:00:00Z",
    texto: ["Talleres Quimera SL entregó dos avisos por escrito por faltas de puntualidad, en septiembre y octubre de 2026."],
  },
  {
    expediente: 15, nombre: "Resolución del paro.pdf", creado_en: "2026-11-05T08:50:00Z",
    texto: ["Se reconoce a Elena Prieto Sanz la prestación por desempleo."],
  },
  {
    expediente: 5, nombre: "Sentencia de la herencia.pdf", creado_en: "2025-11-28T10:00:00Z",
    texto: ["Se aprueba la división de la herencia en tres partes iguales."],
  },
  {
    expediente: 4, nombre: "Citación de Óscar.pdf", creado_en: "2026-10-02T23:40:00Z",
    texto: ["Óscar Núñez Peña queda citado para declarar cuando el juzgado lo señale."],
  },
  {
    expediente: 6, nombre: "Citación de Ana Belén.pdf", creado_en: "2026-12-22T09:20:00Z",
    texto: [
      "Juzgado de lo Social número 98 de Madrid. Autos 871/2026.",
      "Se cita a Ana Belén Ruiz Soto y a Almacenes Fantasía SA al acto del juicio, el 18 de febrero de 2027 a las 12:00 horas, en la sala 2.",
      "Las partes acudirán con las pruebas de que intenten valerse.",
    ],
  },
].map(({ expediente, cliente, nombre, creado_en, texto }, posicion) => {
  const id = `f0000000-0000-4000-8000-${String(posicion + 1).padStart(12, "0")}`;
  const pdf = crearPdf(nombre.replace(/\.pdf$/, ""), texto);
  const fila = expediente ? expedientes[expediente - 1].fila : null;
  return {
    pdf,
    fila: {
      id,
      despacho_id: despachos[0].id,
      cliente_id: fila?.cliente_id ?? clientes[(cliente ?? 1) - 1].id,
      expediente_id: fila?.id ?? null,
      nombre,
      creado_en,
      tamano: pdf.length,
      estado: "listo",
    },
  };
});

// Cuentan desde el día en que se ejecuta, para que siempre haya algo urgente. El juicio es fijo:
// su fecha sale también en el decreto de admisión.
const plazos = [
  { expediente: 3, tipo: "tarea", titulo: "Presentar el monitorio contra Transportes Imaginarios", dias: -1 },
  { expediente: 1, tipo: "papel", titulo: "Pedir a Elena su evaluación de 2025", dias: 0 },
  { expediente: 1, tipo: "plazo", titulo: "Presentar la prueba documental del juicio", dias: 1 },
  { expediente: 2, tipo: "vista", titulo: "Reunión con Marta para preparar las medidas provisionales", dias: 5, hora: "17:00" },
  { expediente: 4, tipo: "papel", titulo: "Pedir copia del atestado", dias: 8 },
  { expediente: 1, tipo: "vista", titulo: "Juicio por despido, sala 4", fecha: "2027-02-03", hora: "10:00" },
  { expediente: 2, tipo: "plazo", titulo: "Aportar el certificado de matrimonio", dias: -3, hecho: true },
  { expediente: 8, tipo: "plazo", titulo: "Contestar a la oferta del casero", dias: 2 },
  { expediente: 6, tipo: "papel", titulo: "Pedir a Ana Belén el certificado del colegio", dias: 3 },
  { expediente: 12, tipo: "tarea", titulo: "Comprobar si el vecino ha pagado", dias: 6 },
  { expediente: 14, tipo: "vista", titulo: "Conciliación con el antiguo mecánico", dias: 12, hora: "09:30" },
  { expediente: 7, tipo: "vista", titulo: "Conciliación de Hassan", dias: 16, hora: "12:00" },
  { expediente: 10, tipo: "plazo", titulo: "Contestar a la propuesta de renta", dias: 22 },
  { expediente: 13, tipo: "papel", titulo: "Reunir los recibos de Marta", dias: 28 },
  { expediente: 9, tipo: "tarea", titulo: "Preguntar por el recurso de Pilar", dias: 36 },
  { expediente: 11, tipo: "vista", titulo: "Juicio por las filtraciones del garaje", fecha: "2027-03-09", hora: "11:30" },
].map(({ expediente, dias = 0, fecha, ...plazo }, posicion) => ({
  id: `90000000-0000-4000-8000-${String(posicion + 1).padStart(12, "0")}`,
  despacho_id: despachos[0].id,
  expediente_id: expedientes[expediente - 1].fila.id,
  fecha: fecha ?? sumarDias(hoy(), dias),
  hora: null,
  hecho: false,
  ...plazo,
}));

async function guardarUsuario(email: string): Promise<string> {
  const { data: lista, error: errorLista } = await supabase.auth.admin.listUsers({ perPage: 1000 });
  if (errorLista) throw errorLista;

  const existente = lista.users.find((usuario) => usuario.email === email);
  // Mientras está marcada como compartida, la base de datos no deja tocar su contraseña.
  if (existente) {
    const { error: errorMarca } = await supabase
      .from("perfiles").update({ compartida: false }).eq("id", existente.id);
    if (errorMarca) throw errorMarca;
  }
  const { data, error } = existente
    ? await supabase.auth.admin.updateUserById(existente.id, { password: contrasena })
    : await supabase.auth.admin.createUser({ email, password: contrasena, email_confirm: true });
  if (error) throw error;
  return data.user.id;
}

const { error: errorDespachos } = await supabase.from("despachos").upsert(despachos);
if (errorDespachos) throw errorDespachos;

const { error: errorClientes } = await supabase.from("clientes").upsert(clientes);
if (errorClientes) throw errorClientes;

const idsUsuarios: string[] = [];
for (const { email, ...perfil } of usuarios) {
  const id = await guardarUsuario(email);
  idsUsuarios.push(id);
  const { error } = await supabase.from("perfiles").upsert({
    id, activo: true, cliente_id: null, foto_en: null, presencia: "en_linea", vuelta_en: null,
    suplente_id: null, fondo: null, orden: "movimiento", aviso_dias: 7, trato: null, letra: "normal",
    avisar_por: null, compartida: true, ...perfil,
  });
  if (error) throw error;
}

const { error: errorExpedientes } = await supabase
  .from("expedientes")
  .upsert(expedientes.map(({ fila }) => fila));
if (errorExpedientes) throw errorExpedientes;

const { error: errorActuaciones } = await supabase.from("actuaciones").upsert(
  expedientes.flatMap(({ actuaciones }) =>
    actuaciones.map((actuacion) => ({ ...actuacion, autor_id: idsUsuarios[0] })),
  ),
);
if (errorActuaciones) throw errorActuaciones;

for (const { fila, pdf } of documentos) {
  const { error } = await supabase.storage
    .from("documentos")
    .upload(`${fila.despacho_id}/${fila.id}`, pdf, { contentType: "application/pdf", upsert: true });
  if (error) throw error;
}
const { error: errorDocumentos } = await supabase
  .from("documentos")
  .upsert(documentos.map(({ fila }) => ({ ...fila, subido_por: idsUsuarios[0] })));
if (errorDocumentos) throw errorDocumentos;

const { error: errorPlazos } = await supabase.from("plazos").upsert(plazos);
if (errorPlazos) throw errorPlazos;

const { error: errorSolicitudes } = await supabase.from("solicitudes").upsert(solicitudes);
if (errorSolicitudes) throw errorSolicitudes;

console.log(
  `Listos ${despachos.length} despachos, ${usuarios.length} usuarios, ${clientes.length} clientes, ${expedientes.length} expedientes, ${documentos.length} documentos, ${plazos.length} plazos y ${solicitudes.length} solicitudes.`,
);
