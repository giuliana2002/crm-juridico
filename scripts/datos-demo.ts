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

console.log(`Listos ${despachos.length} despachos y ${usuarios.length} usuarios.`);
