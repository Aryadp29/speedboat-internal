import { createHmac, timingSafeEqual } from 'node:crypto';

export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

const SESSION_TTL_MS = SESSION_TTL_SECONDS * 1000;
const CLOCK_SKEW_MS = 60_000;
const TOKEN_VERSION = 1;

interface SessionPayload {
  v: typeof TOKEN_VERSION;
  sub: string;
  iat: number;
  exp: number;
}

export interface VerifiedSession {
  userId: string;
  issuedAt: number;
  expiresAt: number;
}

function getSecret(): Buffer {
  const secret = process.env.AUTH_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error('AUTH_SECRET must be set to at least 32 characters.');
  }

  return Buffer.from(secret, 'utf8');
}

function sign(encodedPayload: string): string {
  return createHmac('sha256', getSecret()).update(encodedPayload).digest('base64url');
}

function isSessionPayload(value: unknown): value is SessionPayload {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const payload = value as Record<string, unknown>;

  return (
    payload.v === TOKEN_VERSION &&
    typeof payload.sub === 'string' &&
    payload.sub.length > 0 &&
    typeof payload.iat === 'number' &&
    Number.isInteger(payload.iat) &&
    typeof payload.exp === 'number' &&
    Number.isInteger(payload.exp)
  );
}

/**
 * Creates a signed, stateless session token.
 * The payload contains no personal data beyond the user ID.
 */
export function createSessionToken(userId: string, now: number = Date.now()): string {
  if (!userId) {
    throw new Error('userId is required to create a session token.');
  }

  const payload: SessionPayload = {
    v: TOKEN_VERSION,
    sub: userId,
    iat: now,
    exp: now + SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');

  return `${encodedPayload}.${sign(encodedPayload)}`;
}

/** Verifies the HMAC signature, payload shape, and expiry of a session token. */
export function verifySessionToken(
  token: string | null | undefined,
  now: number = Date.now(),
): VerifiedSession | null {
  if (!token) {
    return null;
  }

  const parts = token.split('.');

  if (parts.length !== 2) {
    return null;
  }

  const [encodedPayload, signature] = parts;

  if (!encodedPayload || !signature) {
    return null;
  }

  const expectedSignature = sign(encodedPayload);
  const actualBuffer = Buffer.from(signature, 'base64url');
  const expectedBuffer = Buffer.from(expectedSignature, 'base64url');

  if (
    actualBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(actualBuffer, expectedBuffer)
  ) {
    return null;
  }

  let payload: unknown;

  try {
    payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }

  if (!isSessionPayload(payload)) {
    return null;
  }

  if (
    payload.exp <= now ||
    payload.exp <= payload.iat ||
    payload.iat <= 0 ||
    payload.iat > now + CLOCK_SKEW_MS
  ) {
    return null;
  }

  return {
    userId: payload.sub,
    issuedAt: payload.iat,
    expiresAt: payload.exp,
  };
}
