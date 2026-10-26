const WINDOW_MS = 15 * 60 * 1000;
const MAX_USER_ATTEMPTS = 5;
const MAX_IP_ATTEMPTS = 20;

interface AttemptBucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, AttemptBucket>();

export interface LoginRateLimitResult {
  allowed: boolean;
  retryAfterMs: number;
}

export const LOGIN_RATE_LIMIT = {
  windowMs: WINDOW_MS,
  maxUserAttempts: MAX_USER_ATTEMPTS,
  maxIpAttempts: MAX_IP_ATTEMPTS,
} as const;

function userKey(ip: string, username: string): string {
  return `user:${ip}:${username}`;
}

function ipKey(ip: string): string {
  return `ip:${ip}`;
}

function pruneExpired(now: number): void {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
}

function getBucket(key: string, now: number): AttemptBucket {
  const current = buckets.get(key);

  if (current && current.resetAt > now) {
    return current;
  }

  const bucket = { count: 0, resetAt: now + WINDOW_MS };
  buckets.set(key, bucket);
  return bucket;
}

/** Checks without consuming an attempt. Attempts are consumed by recordLoginFailure. */
export function checkLoginRateLimit(
  ip: string,
  username: string,
  now: number = Date.now(),
): LoginRateLimitResult {
  pruneExpired(now);

  const userBucket = getBucket(userKey(ip, username), now);
  const addressBucket = getBucket(ipKey(ip), now);
  const userBlocked = userBucket.count >= MAX_USER_ATTEMPTS;
  const addressBlocked = addressBucket.count >= MAX_IP_ATTEMPTS;

  if (!userBlocked && !addressBlocked) {
    return { allowed: true, retryAfterMs: 0 };
  }

  const resetAt = Math.max(
    userBlocked ? userBucket.resetAt : 0,
    addressBlocked ? addressBucket.resetAt : 0,
  );

  return { allowed: false, retryAfterMs: Math.max(0, resetAt - now) };
}

export function recordLoginFailure(ip: string, username: string, now: number = Date.now()): void {
  pruneExpired(now);

  const userBucket = getBucket(userKey(ip, username), now);
  userBucket.count += 1;

  const addressBucket = getBucket(ipKey(ip), now);
  addressBucket.count += 1;
}

/** A successful login clears only the user-specific counter; IP protection remains. */
export function clearUserLoginFailures(ip: string, username: string): void {
  buckets.delete(userKey(ip, username));
}

export function resetLoginRateLimitForTests(): void {
  buckets.clear();
}
