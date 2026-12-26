import type { NextConfig } from "next";

/** Vercel ya añade `Strict-Transport-Security`. */
const CABECERAS = [
  // Lo que puede ejecutar cada página lo decide `proxy.ts`, porque cambia en cada visita.
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Las direcciones llevan búsquedas e identificadores: no salen de aquí.
  { key: "Referrer-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  typedRoutes: true,
  poweredByHeader: false,
  headers: () => [{ source: "/:ruta*", headers: CABECERAS }],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
