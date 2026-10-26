import { beforeEach, describe, expect, it } from 'vitest';

import {
  checkLoginRateLimit,
  clearUserLoginFailures,
  LOGIN_RATE_LIMIT,
  recordLoginFailure,
  resetLoginRateLimitForTests,
} from '@/server/auth/rate-limit';

const NOW = Date.UTC(2026, 9, 26, 3, 0, 0);

describe('login rate limit', () => {
  beforeEach(() => {
    resetLoginRateLimitForTests();
  });

  it('blocks a username after the maximum number of failures', () => {
    for (let attempt = 0; attempt < LOGIN_RATE_LIMIT.maxUserAttempts; attempt += 1) {
      expect(checkLoginRateLimit('10.0.0.1', 'owner1', NOW).allowed).toBe(true);
      recordLoginFailure('10.0.0.1', 'owner1', NOW);
    }

    const blocked = checkLoginRateLimit('10.0.0.1', 'owner1', NOW);

    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterMs).toBe(LOGIN_RATE_LIMIT.windowMs);
  });

  it('clears the username limit after a successful login', () => {
    for (let attempt = 0; attempt < LOGIN_RATE_LIMIT.maxUserAttempts; attempt += 1) {
      recordLoginFailure('10.0.0.2', 'owner1', NOW);
    }

    expect(checkLoginRateLimit('10.0.0.2', 'owner1', NOW).allowed).toBe(false);

    clearUserLoginFailures('10.0.0.2', 'owner1');

    expect(checkLoginRateLimit('10.0.0.2', 'owner1', NOW).allowed).toBe(true);
  });

  it('allows attempts again after the window expires', () => {
    for (let attempt = 0; attempt < LOGIN_RATE_LIMIT.maxUserAttempts; attempt += 1) {
      recordLoginFailure('10.0.0.3', 'owner1', NOW);
    }

    expect(
      checkLoginRateLimit('10.0.0.3', 'owner1', NOW + LOGIN_RATE_LIMIT.windowMs - 1).allowed,
    ).toBe(false);
    expect(checkLoginRateLimit('10.0.0.3', 'owner1', NOW + LOGIN_RATE_LIMIT.windowMs).allowed).toBe(
      true,
    );
  });

  it('protects one address across many usernames', () => {
    for (let attempt = 0; attempt < LOGIN_RATE_LIMIT.maxIpAttempts; attempt += 1) {
      const username = `unknown-${attempt}`;

      expect(checkLoginRateLimit('10.0.0.4', username, NOW).allowed).toBe(true);
      recordLoginFailure('10.0.0.4', username, NOW);
    }

    expect(checkLoginRateLimit('10.0.0.4', 'another-user', NOW).allowed).toBe(false);
  });

  it('keeps different addresses independent', () => {
    for (let attempt = 0; attempt < LOGIN_RATE_LIMIT.maxUserAttempts; attempt += 1) {
      recordLoginFailure('10.0.0.5', 'owner1', NOW);
    }

    expect(checkLoginRateLimit('10.0.0.5', 'owner1', NOW).allowed).toBe(false);
    expect(checkLoginRateLimit('10.0.0.6', 'owner1', NOW).allowed).toBe(true);
  });
});
