/** Escribe en `.env.local` los datos de la base de datos de pruebas de este ordenador. */
import { execSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const archivo = ".env.local";
const salida = execSync("npx supabase status --output json", {
  encoding: "utf8",
  stdio: ["ignore", "pipe", "ignore"],
});
const estado = JSON.parse(salida.slice(salida.indexOf("{"), salida.lastIndexOf("}") + 1));

const valores = new Map<string, string>();
if (existsSync(archivo)) {
  for (const linea of readFileSync(archivo, "utf8").split(/\r?\n/)) {
    const separador = linea.indexOf("=");
    if (separador > 0 && !linea.startsWith("#")) {
      valores.set(linea.slice(0, separador), linea.slice(separador + 1));
    }
  }
}

valores.set("NEXT_PUBLIC_SUPABASE_URL", estado.API_URL);
valores.set("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", estado.PUBLISHABLE_KEY);
valores.set("SUPABASE_SECRET_KEY", estado.SECRET_KEY);
if (!valores.get("DEMO_PASSWORD")) {
  valores.set("DEMO_PASSWORD", randomBytes(12).toString("base64url"));
}

writeFileSync(archivo, [...valores].map(([clave, valor]) => `${clave}=${valor}`).join("\n") + "\n");
console.log(`${archivo} apunta a ${estado.API_URL}`);
