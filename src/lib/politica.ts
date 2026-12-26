export function politicaDeContenido(pase: string, supabase: string, desarrollo = false): string {
  const datos = new URL(supabase).origin;
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${pase}' 'strict-dynamic'${desarrollo ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' blob: data: ${datos}`,
    "font-src 'self'",
    `connect-src 'self' ${datos}${desarrollo ? " ws:" : ""}`,
    `frame-src 'self' ${datos}`,
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ].join("; ");
}
