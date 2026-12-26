import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { politicaDeContenido } from "@/lib/politica";
import { cookieOptions } from "./cookies";
import { supabaseClave, supabaseUrl } from "./entorno";

/** Se abren sin cuenta. */
const PUBLICAS = ["/login", "/pedir-acceso", "/registro", "/confirmar"];

/** Renueva la sesión y manda a `/login` a quien no la tenga. */
export async function actualizarSesion(request: NextRequest) {
  const politica = politicaDeContenido(
    Buffer.from(crypto.randomUUID()).toString("base64"),
    supabaseUrl,
    process.env.NODE_ENV === "development",
  );
  // Next.js lee el pase de la petición y lo pone en sus programas.
  request.headers.set("Content-Security-Policy", politica);
  const seguir = () => {
    const nueva = NextResponse.next({ request });
    nueva.headers.set("Content-Security-Policy", politica);
    return nueva;
  };
  let respuesta = seguir();

  const supabase = createServerClient(supabaseUrl, supabaseClave, {
    cookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(nuevas, cabeceras) {
        for (const { name, value } of nuevas) request.cookies.set(name, value);
        respuesta = seguir();
        for (const { name, value, options } of nuevas) respuesta.cookies.set(name, value, options);
        for (const [nombre, valor] of Object.entries(cabeceras))
          respuesta.headers.set(nombre, valor);
      },
    },
  });

  // Tiene que ir justo después de crear el cliente: comprueba la sesión y la renueva.
  const { data } = await supabase.auth.getClaims();
  const { pathname, search } = request.nextUrl;
  if (data?.claims || PUBLICAS.includes(pathname)) return respuesta;
  // Al guardar un formulario, una redirección rompería la página y se perdería lo escrito.
  // Se deja pasar: la base de datos no guarda nada sin sesión y el formulario lo explica.
  if (request.method === "POST" && request.headers.has("next-action")) return respuesta;

  const login = new URL("/login", request.url);
  if (pathname !== "/") login.searchParams.set("siguiente", pathname + search);
  const redireccion = NextResponse.redirect(login);
  for (const cookie of respuesta.cookies.getAll()) redireccion.cookies.set(cookie);
  return redireccion;
}
