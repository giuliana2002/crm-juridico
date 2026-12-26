import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import { connection } from "next/server";
import "./globals.css";

const texto = IBM_Plex_Sans({ subsets: ["latin"], variable: "--font-texto" });

export const metadata: Metadata = {
  title: { default: "CRM jurídico", template: "%s | CRM jurídico" },
  description: "Clientes, expedientes y archivos del despacho.",
  robots: { index: false, follow: false },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Una página guardada de antemano no llevaría el pase que piden sus programas.
  await connection();
  return (
    <html lang="es" className={texto.variable}>
      <body>{children}</body>
    </html>
  );
}
