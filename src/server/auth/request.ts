import 'server-only';

import { headers } from 'next/headers';

/**
 * Reads the client address from proxy headers.
 * Production deployments must ensure these headers come from a trusted proxy.
 */
export async function getClientIp(): Promise<string> {
  const requestHeaders = await headers();
  const forwardedFor = requestHeaders.get('x-forwarded-for');

  if (forwardedFor) {
    const firstAddress = forwardedFor.split(',')[0]?.trim();

    if (firstAddress) {
      return firstAddress;
    }
  }

  return requestHeaders.get('x-real-ip')?.trim() || 'unknown';
}
