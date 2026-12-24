import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import type { Database } from "@/lib/supabase/tipos";
import { clienteSinSesion, DESPACHO_A, entrar } from "./sesion";

const sistema = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);

describe("mirar un código sin tener cuenta", () => {
  it("enseña quién invita y nada más", async () => {
    const lucia = await entrar("demo@example.com");
    const persona = `Prueba ${randomUUID().slice(0, 8)}`;
    const { data: codigo } = await lucia.rpc("invitar", { para: "abogado", persona });
    const { data: despacho } = await lucia
      .from("despachos")
      .select("color, saludo, logo_en")
      .eq("id", DESPACHO_A)
      .single();
    try {
      const { data } = await clienteSinSesion().rpc("mirar_codigo", { codigo: codigo! });
      // Exacto: si algún día la función enseña un dato de más, esta prueba falla.
      expect(data).toEqual([
        {
          papel: "abogado",
          nombre: persona,
          despacho: "Robledo y Asociados",
          despacho_id: DESPACHO_A,
          ...despacho,
        },
      ]);
    } finally {
      await sistema.from("invitaciones").delete().eq("nombre", persona);
    }
  });
});
