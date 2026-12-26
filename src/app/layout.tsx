import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const texto = Inter({ subsets: ["latin"], variable: "--font-texto" });

export const metadata: Metadata = {
  title: { default: "CRM jurídico", template: "%s | CRM jurídico" },
  description: "Clientes, expedientes y archivos del despacho.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={texto.variable}>
      <body>{children}</body>
    </html>
  );
}
