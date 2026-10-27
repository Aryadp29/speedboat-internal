import { NextResponse, type NextRequest } from 'next/server';

import { buildContentSecurityPolicy } from '@/server/security/csp';

const PRIVATE_PREFIXES = ['/owner', '/sopir', '/abk', '/login'];

function isPrivatePath(pathname: string): boolean {
  return PRIVATE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * Menambahkan nonce dan Content-Security-Policy pada request agar Next.js
 * memberi nonce pada script bawaannya, lalu mengirim CSP yang sama pada
 * response. Halaman berisi data staf juga ditandai `no-store` agar tidak
 * disimpan oleh cache browser atau proxy bersama.
 */
export function proxy(request: NextRequest): NextResponse {
  const nonce = Buffer.from(crypto.randomUUID(), 'utf8').toString('base64');
  const isDevelopment = process.env.NODE_ENV !== 'production';
  const contentSecurityPolicy = buildContentSecurityPolicy({
    nonce,
    development: isDevelopment,
  });

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', contentSecurityPolicy);

  const response = NextResponse.next({ request: { headers: requestHeaders } });

  response.headers.set('Content-Security-Policy', contentSecurityPolicy);

  if (isPrivatePath(request.nextUrl.pathname)) {
    response.headers.set('Cache-Control', 'private, no-store');
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Jalankan untuk halaman dan server action, tetapi lewati aset statis dan
     * health check agar pemantauan tetap ringan. Endpoint kesehatan tetap
     * mendapat header keamanan dari next.config.ts.
     */
    '/((?!api/health|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map|woff2?)$).*)',
  ],
};
