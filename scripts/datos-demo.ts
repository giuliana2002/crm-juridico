/**
 * Crea o restaura los datos ficticios. Se puede ejecutar tantas veces como haga falta.
 * Uso: npm run datos-demo            (lee .env.local)
 *      npm run datos-demo -- .env.x  (lee otro archivo)
 */
import { createClient } from "@supabase/supabase-js";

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

for (const { email, nombre, despacho_id } of usuarios) {
  const id = await guardarUsuario(email);
  const { error } = await supabase.from("perfiles").upsert({ id, nombre, despacho_id });
  if (error) throw error;
}

const { error: errorClientes } = await supabase.from("clientes").upsert(clientes);
if (errorClientes) throw errorClientes;

console.log(
  `Listos ${despachos.length} despachos, ${usuarios.length} usuarios y ${clientes.length} clientes.`,
);
