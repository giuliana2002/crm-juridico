import type { CookieOptionsWithName } from "@supabase/ssr";

export const cookieOptions: CookieOptionsWithName = {
  httpOnly: true,
  secure: Boolean(process.env.VERCEL),
  sameSite: "lax",
  path: "/",
};
