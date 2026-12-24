import Link from "next/link";

export default function NotFound() {
  return (
    <main className="claro grid min-h-dvh place-content-center gap-3 px-6">
      <h1 className="font-titulo text-4xl font-medium tracking-tight">Esta página no existe</h1>
      <p className="text-muted-foreground">Puede que el enlace esté incompleto o que se haya movido.</p>
      <Link href="/" className="font-semibold text-primary underline underline-offset-4">
        Ir a Inicio
      </Link>
    </main>
  );
}
