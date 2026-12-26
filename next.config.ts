import type { NextConfig } from "next";

/** Vercel ya añade `Strict-Transport-Security`. */
const CABECERAS = [
  // Nadie puede meter la aplicación en otra web. Ella misma sí, para enseñar un PDF en su página.
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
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
