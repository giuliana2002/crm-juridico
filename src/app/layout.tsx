import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next } from "next/font/google";
import "./globals.css";

// Distingue bien 0/O y 1/l/I, algo que importa al leer NIF y números de autos.
const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ["latin"],
  variable: "--font-atkinson",
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: { default: "CRM jurídico", template: "%s | CRM jurídico" },
  description: "Clientes, expedientes y archivos del despacho.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={atkinson.variable}>
      <body>{children}</body>
    </html>
  );
}
