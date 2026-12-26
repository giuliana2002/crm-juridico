import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseClave, supabaseUrl } from "./entorno";

/** Se abren sin cuenta. */
const PUBLICAS = ["/login", "/pedir-acceso", "/registro", "/confirmar"];

/** Renueva la sesión y manda a `/login` a quien no la tenga. */
export async function actualizarSesion(request: NextRequest) {
  let respuesta = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseClave, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(nuevas, cabeceras) {
        for (const { name, value } of nuevas) request.cookies.set(name, value);
        respuesta = NextResponse.next({ request });
        for (const { name, value, options } of nuevas) respuesta.cookies.set(name, value, options);
        for (const [nombre, valor] of Object.entries(cabeceras)) respuesta.headers.set(nombre, valor);
      },
    },
  });

  // Tiene que ir justo después de crear el cliente: comprueba la sesión y la renueva.
  const { data } = await supabase.auth.getClaims();
  const { pathname, search } = request.nextUrl;
  if (data?.claims || PUBLICAS.includes(pathname)) return respuesta;

  const login = new URL("/login", request.url);
  if (pathname !== "/") login.searchParams.set("siguiente", pathname + search);
  const redireccion = NextResponse.redirect(login);
  for (const cookie of respuesta.cookies.getAll()) redireccion.cookies.set(cookie);
  return redireccion;
}
