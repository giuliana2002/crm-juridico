import type { Lectura } from "./lectura";

/**
 * Lecturas preparadas para los documentos ficticios, por la huella SHA-256 de cada archivo.
 * Cada `cita` es texto literal del documento; lo comprueba `tests/permisos/lectura.test.ts`.
 */
export const EJEMPLOS: Record<string, Lectura> = {
  // Carta de despido
  b6d255015417b93a088a0821c927616a5ccb615708c19fe7807022c0f88fd31b: {
    resumen:
      "La empresa despide a Elena por bajo rendimiento, con efectos el mismo día. La carta no concreta ningún hecho y ofrece la liquidación en sus oficinas.",
    partes: [
      { nombre: "Elena", papel: "Trabajadora" },
      { nombre: "Distribuciones Inventadas SL", papel: "Empresa" },
    ],
    fechas: [
      {
        fecha: "2026-09-24",
        que: "Fecha de la carta y del despido",
        cita: "Getafe, 24 de septiembre de 2026",
      },
    ],
    propuestas: [
      { tipo: "plazo", titulo: "Reclamar contra el despido" },
      { tipo: "tarea", titulo: "Revisar la liquidación de haberes" },
    ],
  },
  // Nóminas 2026
  "81a2d288fdf2920545dcfa81dc99b3c5154908768269840feee8017e546d3bd0": {
    resumen:
      "Nóminas de Elena de enero a agosto de 2026. Cobra 1.850 € brutos al mes con las pagas extra incluidas y trabaja en la empresa desde mayo de 2017.",
    partes: [{ nombre: "Elena Prieto Sanz", papel: "Trabajadora" }],
    fechas: [{ fecha: "2017-05-02", que: "Antigüedad", cita: "Antigüedad: 2 de mayo de 2017" }],
    propuestas: [],
  },
  // Demanda por despido
  "608fbaf13edd552df023a6d1978e9746427742bc911e161fbbd3ee1cc4ec8b3d": {
    resumen:
      "Demanda de Elena contra la empresa. Pide que el despido se declare improcedente, con readmisión o una indemnización de 18.900 €.",
    partes: [
      { nombre: "Elena Prieto Sanz", papel: "Demandante" },
      { nombre: "Distribuciones Inventadas SL", papel: "Demandada" },
      { nombre: "Lucía Robledo", papel: "Letrada de Elena" },
    ],
    fechas: [],
    propuestas: [],
  },
  // Decreto de admisión
  "8e609bab666c0f8cbb51bd0382809b4bbc21ef771d4b90bba3b47030ecf015e5": {
    resumen:
      "El Juzgado de lo Social n.º 99 de Madrid admite la demanda (autos 912/2026) y pone fecha al juicio.",
    partes: [{ nombre: "Juzgado de lo Social número 99 de Madrid", papel: "Juzgado" }],
    fechas: [
      {
        fecha: "2027-02-03",
        que: "Juicio a las 10:00, en la sala 4",
        cita: "el acto del juicio para el 3 de febrero de 2027 a las 10:00 horas, en la sala 4",
      },
    ],
    propuestas: [{ tipo: "vista", titulo: "Juicio, sala 4", fecha: "2027-02-03", hora: "10:00" }],
  },
  // Demanda de divorcio
  f682ff25657eb342f8c13fde118f72c6879f53518edd69959e03f13da3482958: {
    resumen:
      "Marta pide el divorcio, la custodia compartida de sus dos hijos y el uso de la vivienda familiar.",
    partes: [{ nombre: "Marta Iglesias Roca", papel: "Demandante" }],
    fechas: [],
    propuestas: [],
  },
  // Burofax a Transportes Imaginarios
  e834166d5410fd36f5202368feb55671050b49ff12399744b76b7e26fde8bffa: {
    resumen:
      "El taller reclama tres facturas de reparación, 7.420 € en total, y da diez días para pagar.",
    partes: [{ nombre: "Talleres Quimera SL", papel: "Quien reclama" }],
    fechas: [],
    propuestas: [{ tipo: "tarea", titulo: "Comprobar si han pagado tras el burofax" }],
  },
  // Correo de Iñaki sobre la fianza
  "8f4295bccf0a9b9268397674bdc972b8e34466e3f1bbbf061630238fd71e859a": {
    resumen:
      "Iñaki dejó el piso hace dos meses y el casero no le devuelve la fianza. Pregunta si el despacho puede ayudarle.",
    partes: [],
    fechas: [],
    propuestas: [{ tipo: "tarea", titulo: "Contestar al correo sobre la fianza" }],
  },
  // Solicitud de horario
  "0efa8f510b1f87d4e8cd19ec2aed76eb401f3d924231a0a637e35a2c7d275c07": {
    resumen: "Ana Belén pide a su empresa el turno fijo de mañana para atender a su hija.",
    partes: [
      { nombre: "Ana Belén Ruiz Soto", papel: "Trabajadora" },
      { nombre: "Almacenes Fantasía SA", papel: "Empresa" },
    ],
    fechas: [],
    propuestas: [],
  },
  // Respuesta de la empresa
  "947b174174efdb35ed9a86abc3c3c9d998448b2c3168690dcdfb846fbc1cc2c5": {
    resumen: "La empresa niega el cambio de turno por motivos de organización y no explica cuáles.",
    partes: [{ nombre: "Almacenes Fantasía SA", papel: "Empresa" }],
    fechas: [],
    propuestas: [{ tipo: "plazo", titulo: "Reclamar contra la negativa de la empresa" }],
  },
  // Demanda de conciliación
  c735ee0445226033a02f2783648e32514384af5d20d1a78b5b99961fe8cf1e78: {
    resumen: "Ana Belén pide que se reconozca su derecho a trabajar en turno fijo de mañana.",
    partes: [{ nombre: "Ana Belén Ruiz Soto", papel: "Demandante" }],
    fechas: [],
    propuestas: [],
  },
  // Partes de trabajo
  "035aba93c2e4ec35cafd80dc59d62ea97a722ddc9a2014f1627db20aa5a98e43": {
    resumen: "Hassan hizo 218 horas extra entre julio de 2025 y junio de 2026.",
    partes: [{ nombre: "Hassan El Amrani", papel: "Trabajador" }],
    fechas: [],
    propuestas: [],
  },
  // Papeleta de conciliación
  "9c3aa2cd833a5a85af47eddfc9fc000ab6d40ada7011c7657b9dab4f572fb90c": {
    resumen: "Hassan reclama 4.360 € a la constructora por horas extra que no le han pagado.",
    partes: [
      { nombre: "Hassan El Amrani", papel: "Quien reclama" },
      { nombre: "Construcciones Humo SL", papel: "Empresa" },
    ],
    fechas: [],
    propuestas: [],
  },
  // Contrato de alquiler de Lucas
  "87d309aef23ad895ede97df572a1086da1880ca11df05d6666279a46a68f75df": {
    resumen: "Alquiler de una vivienda por 900 € al mes, con una fianza de 1.800 €.",
    partes: [],
    fechas: [],
    propuestas: [],
  },
  // Oferta del casero
  "7b11facf4308ea1af32cec79ddfc3d47b11ba1fbd368f3a9762fc669a8480b23": {
    resumen: "El casero ofrece devolver 900 € a cambio de dar el asunto por terminado.",
    partes: [{ nombre: "El propietario", papel: "Casero" }],
    fechas: [],
    propuestas: [{ tipo: "tarea", titulo: "Preguntar al cliente si acepta los 900 €" }],
  },
  // Resolución de dependencia
  f322ba395062df590b432dcdf1866e86556e34afe7e38b44bc723ddc94bba3a4: {
    resumen:
      "Reconocen a Pilar el grado I de dependencia. La resolución se puede recurrir en alzada.",
    partes: [{ nombre: "Pilar Otero Campos", papel: "Interesada" }],
    fechas: [],
    propuestas: [{ tipo: "plazo", titulo: "Presentar el recurso de alzada" }],
  },
  // Recurso de alzada
  "84a798f37ae559c1e57b63109f0f6ee7655fcbd2d5a08f437f6cddbea01db5a9": {
    resumen: "Pilar pide el grado II de dependencia y acompaña informes médicos.",
    partes: [{ nombre: "Pilar Otero Campos", papel: "Recurrente" }],
    fechas: [],
    propuestas: [],
  },
  // Contrato del local
  fec961ba280ac6a23ca93fd20dccb3a27bf0fdd8274e3baf6a062489ad019f1b: {
    resumen:
      "Alquiler de un local de negocio en la calle Inventada 31 de Getafe, por cinco años prorrogables.",
    partes: [],
    fechas: [],
    propuestas: [{ tipo: "tarea", titulo: "Comprobar cuándo vence el contrato del local" }],
  },
  // Informe del perito
  c761ad4a43616d3d447800a3d7df9cccbd780b40d4468eb4e3a493b624b8ff5f: {
    resumen:
      "El perito atribuye las humedades del garaje a una impermeabilización incompleta de la cubierta. Repararla costaría unos 32.000 €.",
    partes: [],
    fechas: [],
    propuestas: [],
  },
  // Acta de la junta
  "22f107eab11a943b7a9f0e16520552b06a1bc49dccd501dc8344e77cf86483a9": {
    resumen: "La comunidad acuerda por mayoría demandar a la constructora de la cubierta.",
    partes: [
      { nombre: "La junta de propietarios de la calle Ficticia 12", papel: "Comunidad" },
      { nombre: "Cubiertas Espejo SL", papel: "Constructora" },
    ],
    fechas: [],
    propuestas: [],
  },
  // Citación a juicio
  "764467c3ca2fc543dd228d4d4d2b81035eca7a7e02253bafa333ec9002561fed": {
    resumen: "El juzgado pone fecha al juicio de los autos 455/2026.",
    partes: [],
    fechas: [
      {
        fecha: "2027-03-09",
        que: "Juicio a las 11:30",
        cita: "Se señala el juicio para el 9 de marzo de 2027 a las 11:30 horas",
      },
    ],
    propuestas: [{ tipo: "vista", titulo: "Juicio", fecha: "2027-03-09", hora: "11:30" }],
  },
  // Certificado de la deuda
  "4f1c05f697048a549c9080b04154f3cc14e34f0b420a0874fceacc4519d904d4": {
    resumen: "El propietario del 3.º B debe catorce meses de comunidad, 1.540 € en total.",
    partes: [{ nombre: "El propietario del 3.º B", papel: "Deudor" }],
    fechas: [],
    propuestas: [],
  },
  // Avisos al trabajador
  cbd77b419104b75e9b9f330107e7b17e58dc00c4f89e79ec7b5558e8ae975fa5: {
    resumen:
      "El taller entregó dos avisos por escrito por faltas de puntualidad, en septiembre y octubre de 2026.",
    partes: [{ nombre: "Talleres Quimera SL", papel: "Empresa" }],
    fechas: [],
    propuestas: [],
  },
  // Resolución del paro
  "4eb4b02d154f04b495fecb112ca8313e903141eea3d54c3015c19484f2501cb2": {
    resumen: "Reconocen a Elena la prestación por desempleo.",
    partes: [{ nombre: "Elena Prieto Sanz", papel: "Interesada" }],
    fechas: [],
    propuestas: [],
  },
  // Sentencia de la herencia
  f075931ceb3288bb742a6005450bed9b1eb0963813bc44621918d19dd74ec59c: {
    resumen: "La sentencia aprueba repartir la herencia en tres partes iguales.",
    partes: [],
    fechas: [],
    propuestas: [],
  },
  // Citación de Óscar
  be586760382239b09fed5eaed4de60a303c6030e3df81cc43321c1a94cb05987: {
    resumen: "Óscar queda citado para declarar, pero el juzgado todavía no ha puesto fecha.",
    partes: [{ nombre: "Óscar Núñez Peña", papel: "Citado" }],
    fechas: [],
    propuestas: [{ tipo: "tarea", titulo: "Preguntar al juzgado la fecha de la declaración" }],
  },
  // Citación de Ana Belén
  a52df7550ec87e0954bc3248747f74f80502b0a6a210bdea9dd82d4131ddf0ff: {
    resumen:
      "El Juzgado de lo Social n.º 98 de Madrid cita a las dos partes a juicio (autos 871/2026). Hay que acudir con las pruebas.",
    partes: [
      { nombre: "Ana Belén Ruiz Soto", papel: "Citada" },
      { nombre: "Almacenes Fantasía SA", papel: "Citada" },
      { nombre: "Juzgado de lo Social número 98 de Madrid", papel: "Juzgado" },
    ],
    fechas: [
      {
        fecha: "2027-02-18",
        que: "Juicio a las 12:00, en la sala 2",
        cita: "al acto del juicio, el 18 de febrero de 2027 a las 12:00 horas, en la sala 2",
      },
    ],
    propuestas: [
      { tipo: "vista", titulo: "Juicio, sala 2", fecha: "2027-02-18", hora: "12:00" },
      { tipo: "tarea", titulo: "Preparar las pruebas para el juicio" },
    ],
  },
};
