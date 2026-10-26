import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { createSessionToken, SESSION_TTL_SECONDS, verifySessionToken } from '@/server/auth/token';

const TEST_SECRET = 'test-session-secret-0123456789abcdef0123456789abcdef';
const originalSecret = process.env.AUTH_SECRET;
const NOW = Date.UTC(2026, 9, 26, 3, 0, 0);

function restoreSecret(secret: string | undefined): void {
  if (secret === undefined) {
    delete process.env.AUTH_SECRET;
  } else {
    process.env.AUTH_SECRET = secret;
  }
}

describe('session token', () => {
  beforeEach(() => {
    process.env.AUTH_SECRET = TEST_SECRET;
  });

  afterAll(() => {
    restoreSecret(originalSecret);
  });

  it('creates a token that verifies for the same user', () => {
    const token = createSessionToken('user-owner-1', NOW);

    expect(verifySessionToken(token, NOW)).toEqual({
      userId: 'user-owner-1',
      issuedAt: NOW,
      expiresAt: NOW + SESSION_TTL_SECONDS * 1000,
    });
  });

  it('rejects an expired token', () => {
    const token = createSessionToken('user-owner-1', NOW);

    expect(verifySessionToken(token, NOW + SESSION_TTL_SECONDS * 1000)).toBeNull();
  });

  it('rejects a token whose payload was changed', () => {
    const token = createSessionToken('user-owner-1', NOW);
    const [encodedPayload, signature] = token.split('.');
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as {
      sub: string;
    };
    payload.sub = 'user-owner-2';
    const tamperedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');

    expect(verifySessionToken(`${tamperedPayload}.${signature}`, NOW)).toBeNull();
  });

  it('rejects a token whose signature was changed', () => {
    const token = createSessionToken('user-owner-1', NOW);
    const [encodedPayload] = token.split('.');

    expect(verifySessionToken(`${encodedPayload}.not-a-valid-signature`, NOW)).toBeNull();
  });

  it('rejects a token signed with another secret', () => {
    const token = createSessionToken('user-owner-1', NOW);
    process.env.AUTH_SECRET = 'another-test-secret-0123456789abcdef0123456789abcdef';

    expect(verifySessionToken(token, NOW)).toBeNull();
  });

  it('rejects malformed tokens', () => {
    expect(verifySessionToken(null, NOW)).toBeNull();
    expect(verifySessionToken('', NOW)).toBeNull();
    expect(verifySessionToken('not-a-token', NOW)).toBeNull();
    expect(verifySessionToken('one.two.three', NOW)).toBeNull();
  });

  it('rejects a token issued too far in the future', () => {
    const token = createSessionToken('user-owner-1', NOW + 120_000);

    expect(verifySessionToken(token, NOW)).toBeNull();
  });

  it('requires a sufficiently long secret', () => {
    const previousSecret = process.env.AUTH_SECRET;
    process.env.AUTH_SECRET = 'too-short';

    try {
      expect(() => createSessionToken('user-owner-1', NOW)).toThrow('AUTH_SECRET');
    } finally {
      restoreSecret(previousSecret);
    }

    delete process.env.AUTH_SECRET;

    try {
      expect(() => createSessionToken('user-owner-1', NOW)).toThrow('AUTH_SECRET');
    } finally {
      restoreSecret(previousSecret);
    }
  });
});
