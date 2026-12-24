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
  { id: "a0000000-0000-4000-8000-000000000001", nombre: "Robledo y Asociados" },
  // Solo sirve para comprobar que los despachos no se ven entre sí.
  { id: "b0000000-0000-4000-8000-000000000001", nombre: "Bufete Marazul" },
];

const usuarios = [
  { email: "demo@example.com", nombre: "Lucía Robledo", despacho_id: despachos[0].id },
  { email: "otro@example.com", nombre: "Andrés Marazul", despacho_id: despachos[1].id },
];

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
  { expediente: 1, tipo: "tarea", titulo: "Pedir a Elena su evaluación de 2025", dias: 0 },
  { expediente: 1, tipo: "plazo", titulo: "Presentar la prueba documental del juicio", dias: 1 },
  { expediente: 2, tipo: "vista", titulo: "Reunión con Marta para preparar las medidas provisionales", dias: 5, hora: "17:00" },
  { expediente: 4, tipo: "tarea", titulo: "Pedir copia del atestado", dias: 8 },
  { expediente: 1, tipo: "vista", titulo: "Juicio por despido, sala 4", fecha: "2027-02-03", hora: "10:00" },
  { expediente: 2, tipo: "plazo", titulo: "Aportar el certificado de matrimonio", dias: -3, hecho: true },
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
  const { data, error } = existente
    ? await supabase.auth.admin.updateUserById(existente.id, { password: contrasena })
    : await supabase.auth.admin.createUser({ email, password: contrasena, email_confirm: true });
  if (error) throw error;
  return data.user.id;
}

const { error: errorDespachos } = await supabase.from("despachos").upsert(despachos);
if (errorDespachos) throw errorDespachos;

const idsUsuarios: string[] = [];
for (const { email, nombre, despacho_id } of usuarios) {
  const id = await guardarUsuario(email);
  idsUsuarios.push(id);
  const { error } = await supabase.from("perfiles").upsert({ id, nombre, despacho_id });
  if (error) throw error;
}

const { error: errorClientes } = await supabase.from("clientes").upsert(clientes);
if (errorClientes) throw errorClientes;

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

console.log(
  `Listos ${despachos.length} despachos, ${usuarios.length} usuarios, ${clientes.length} clientes, ${expedientes.length} expedientes, ${documentos.length} documentos y ${plazos.length} plazos.`,
);
