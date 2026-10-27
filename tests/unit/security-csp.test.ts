import { describe, expect, it } from 'vitest';

import { buildContentSecurityPolicy } from '@/server/security/csp';

const NONCE = 'dGVzdC1ub25jZS12YWx1ZQ==';

describe('content security policy', () => {
  it('menyertakan nonce dan strict-dynamic pada script-src', () => {
    const policy = buildContentSecurityPolicy({ nonce: NONCE, development: false });

    expect(policy).toContain(`script-src 'self' 'nonce-${NONCE}' 'strict-dynamic'`);
    expect(policy).toContain("default-src 'self'");
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).toContain("form-action 'self'");
    expect(policy).toContain('upgrade-insecure-requests');
  });

  it('mengizinkan evaluasi dan websocket hanya saat development', () => {
    const development = buildContentSecurityPolicy({ nonce: NONCE, development: true });

    expect(development).toContain("'unsafe-eval'");
    expect(development).toContain('ws: wss:');
    expect(development).not.toContain('upgrade-insecure-requests');
  });

  it('tidak mengizinkan eval atau websocket pada produksi', () => {
    const production = buildContentSecurityPolicy({ nonce: NONCE, development: false });

    expect(production).not.toContain("'unsafe-eval'");
    expect(production).not.toContain('ws:');
  });

  it('mengizinkan inline style untuk React, Recharts, dan Tailwind', () => {
    const policy = buildContentSecurityPolicy({ nonce: NONCE, development: false });

    expect(policy).toContain("style-src 'self' 'unsafe-inline'");
  });

  it('menolak nonce kosong atau tidak valid', () => {
    expect(() => buildContentSecurityPolicy({ nonce: '', development: false })).toThrow();
    expect(() =>
      buildContentSecurityPolicy({ nonce: "nonce'; script-src *", development: false }),
    ).toThrow();
  });
});
