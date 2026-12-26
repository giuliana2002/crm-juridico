import "server-only";
import { headers } from "next/headers";

/** Desde dónde llega la petición. Vercel escribe esta cabecera y no deja falsearla. */
export async function ipDeLaVisita(): Promise<string> {
  return (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
}
