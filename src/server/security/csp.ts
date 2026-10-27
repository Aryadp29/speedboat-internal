/**
 * Content Security Policy untuk halaman aplikasi.
 *
 * Next.js menambahkan nonce ke script bawaan secara otomatis bila header
 * `Content-Security-Policy` pada request memuat `script-src` dengan nonce.
 * `style-src` tetap mengizinkan inline style karena React dan Recharts memakai
 * atribut `style` untuk ukuran grafik, dan Tailwind menyuntikkan style pada mode
 * development.
 */

export interface ContentSecurityPolicyOptions {
  nonce: string;
  development: boolean;
}

const NONCE_PATTERN = /^[A-Za-z0-9+/=_-]+$/;

export function buildContentSecurityPolicy({
  nonce,
  development,
}: ContentSecurityPolicyOptions): string {
  if (!nonce || !NONCE_PATTERN.test(nonce)) {
    throw new Error('Nonce CSP tidak valid.');
  }

  const directives = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${development ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    `connect-src 'self'${development ? ' ws: wss:' : ''}`,
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];

  if (!development) {
    directives.push('upgrade-insecure-requests');
  }

  return directives.join('; ');
}
