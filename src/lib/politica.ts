/**
 * Qué puede cargar y ejecutar una página. Los programas necesitan la contraseña de un solo uso
 * que Next.js pone en los suyos; uno que se cuele en un texto no la tiene y no se ejecuta.
 */
export function politicaDeContenido(pase: string, supabase: string, desarrollo = false): string {
  const datos = new URL(supabase).origin;
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${pase}' 'strict-dynamic'${desarrollo ? " 'unsafe-eval'" : ""}`,
    // React escribe estilos dentro de las etiquetas, y esos no admiten pase.
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' blob: data: ${datos}`,
    "font-src 'self'",
    `connect-src 'self' ${datos}${desarrollo ? " ws:" : ""}`,
    `frame-src 'self' ${datos}`,
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    // Nadie puede meter la aplicación en otra web. Ella misma sí, para enseñar un PDF en su página.
    "frame-ancestors 'self'",
  ].join("; ");
}
