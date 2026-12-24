import type { Metadata } from "next";
import { Funnel_Display, Funnel_Sans } from "next/font/google";
import "./globals.css";

const texto = Funnel_Sans({ subsets: ["latin"], variable: "--font-funnel-sans" });
const titulos = Funnel_Display({ subsets: ["latin"], variable: "--font-funnel-display" });

export const metadata: Metadata = {
  title: { default: "CRM jurídico", template: "%s | CRM jurídico" },
  description: "Clientes, expedientes y archivos del despacho.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${texto.variable} ${titulos.variable}`}>
      <body>{children}</body>
    </html>
  );
}
