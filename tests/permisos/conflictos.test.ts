import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buscarConflictos } from "@/features/clientes/conflictos";
import type { Database } from "@/lib/supabase/tipos";
import { DESPACHO_A, entrar } from "./sesion";

const admin = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false } },
);
// Letras solas: así no se parece a ningún nombre de otras pruebas.
const marca = `zorr${Array.from({ length: 8 }, () => String.fromCharCode(97 + Math.floor(Math.random() * 26))).join("")}`;
const empresa = { id: crypto.randomUUID(), nombre: `Talleres ${marca} SL` };
const persona = { id: crypto.randomUUID(), nombre: `Persona ${marca}` };
const expediente = crypto.randomUUID();
const vacio = { clientes: [], expedientes: [] };

describe("conflicto de intereses", () => {
  let a: SupabaseClient<Database>;
  let b: SupabaseClient<Database>;

  beforeAll(async () => {
    [a, b] = await Promise.all([entrar("demo@example.com"), entrar("otro@example.com")]);
    await admin
      .from("clientes")
      .insert([empresa, persona].map((c) => ({ ...c, despacho_id: DESPACHO_A })));
    const { error } = await admin.from("expedientes").insert({
      id: expediente,
      despacho_id: DESPACHO_A,
      cliente_id: persona.id,
      titulo: marca,
      materia: "civil",
      contrario: `Panadería (${marca}), S.A.`,
      abierto_en: "2055-01-01",
    });
    expect(error).toBeNull();
  });

  afterAll(async () => {
    await admin.from("expedientes").delete().eq("id", expediente);
    await admin.from("clientes").delete().in("id", [empresa.id, persona.id]);
  });

  it("avisa si la parte contraria es cliente del despacho", async () => {
    expect(await buscarConflictos(a, { contrario: `TALLERES ${marca}, S.L.` })).toEqual({
      ...vacio,
      clientes: [empresa],
    });
  });

  it("avisa si quien llega es la parte contraria de otro asunto", async () => {
    expect(await buscarConflictos(a, { cliente: `panaderia ${marca}` })).toEqual({
      ...vacio,
      expedientes: [{ id: expediente, titulo: marca }],
    });
  });

  it("no avisa del propio cliente, de quien solo comparte una palabra ni sin nombres", async () => {
    const propio = { clienteId: persona.id, cliente: `Panadería ${marca}` };
    expect(await buscarConflictos(a, propio)).toEqual(vacio);
    expect(await buscarConflictos(a, { cliente: marca, contrario: marca })).toEqual(vacio);
    expect(await buscarConflictos(a, { cliente: "  ", contrario: null })).toEqual(vacio);
  });

  it("los signos raros de un nombre no rompen la búsqueda", async () => {
    const raro = `Talleres "${marca}", (S.L.) %_*\\`;
    expect((await buscarConflictos(a, { contrario: raro })).clientes).toEqual([empresa]);
  });

  it("otro despacho no se entera de quién es cliente", async () => {
    expect(
      await buscarConflictos(b, { cliente: `Panadería ${marca}`, contrario: empresa.nombre }),
    ).toEqual(vacio);
  });
});
