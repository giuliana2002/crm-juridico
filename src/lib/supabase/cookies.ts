import type { CookieOptionsWithName } from "@supabase/ssr";

/** La sesión solo la lee el servidor: un código colado en la página no puede llevársela. */
export const cookieOptions: CookieOptionsWithName = {
  httpOnly: true,
  // En local no hay https.
  secure: Boolean(process.env.VERCEL),
  sameSite: "lax",
  path: "/",
};
