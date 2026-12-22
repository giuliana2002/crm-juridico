import type { SupabaseClient } from "@supabase/supabase-js";
import { beforeAll, describe, expect, it } from "vitest";
import { clienteSinSesion, DESPACHO_A, DESPACHO_B, entrar } from "./sesion";

describe("permisos entre despachos", () => {
  let a: SupabaseClient;
  beforeAll(async () => {
    a = await entrar("demo@example.com");
  });

  it("cada usuario ve solo su despacho y a su gente", async () => {
    const despachos = await a.from("despachos").select("id");
    expect(despachos.data).toEqual([{ id: DESPACHO_A }]);

    const perfiles = await a.from("perfiles").select("despacho_id");
    expect(perfiles.data).toEqual([{ despacho_id: DESPACHO_A }]);
  });

  it("nadie puede cambiarse de despacho ni modificar otro", async () => {
    const cambio = await a.from("perfiles").update({ despacho_id: DESPACHO_B }).neq("nombre", "");
    expect(cambio.error?.code).toBe("42501");

    const otro = await a.from("despachos").update({ nombre: "Cambiado" }).eq("id", DESPACHO_B);
    expect(otro.error?.code).toBe("42501");

    const b = await entrar("otro@example.com");
    const { data } = await b.from("despachos").select("nombre");
    expect(data).toEqual([{ nombre: "Bufete Marazul" }]);
  });

  it("sin sesión no se lee nada", async () => {
    const { data, error } = await clienteSinSesion().from("despachos").select("id");
    expect(data).toBeNull();
    expect(error?.code).toBe("42501");
  });

  it("no se puede crear una cuenta desde fuera", async () => {
    const { error } = await clienteSinSesion().auth.signUp({
      email: "intruso@example.com",
      password: "una-clave-larga-123",
    });
    expect(error?.code).toBe("signup_disabled");
  });
});
