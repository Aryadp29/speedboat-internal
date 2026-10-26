import 'server-only';

import { cookies } from 'next/headers';

import {
  createSessionToken,
  SESSION_TTL_SECONDS,
  verifySessionToken,
  type VerifiedSession,
} from './token';

export const SESSION_COOKIE_NAME = 'speedboat_session';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

export async function getSessionToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE_NAME)?.value;
}

export async function getSessionFromCookie(): Promise<VerifiedSession | null> {
  return verifySessionToken(await getSessionToken());
}

export async function setSessionCookie(userId: string): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, createSessionToken(userId), {
    ...COOKIE_OPTIONS,
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, '', {
    ...COOKIE_OPTIONS,
    maxAge: 0,
  });
}
