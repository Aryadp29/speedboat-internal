import { describe, expect, it } from 'vitest';

import { loginSchema } from '@/features/auth/schemas';

describe('login schema', () => {
  it('trims and lowercases the username', () => {
    const result = loginSchema.safeParse({
      username: '  Owner1 ',
      password: 'rahasia',
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.username).toBe('owner1');
      expect(result.data.password).toBe('rahasia');
    }
  });

  it('does not trim the password', () => {
    const result = loginSchema.safeParse({
      username: 'owner1',
      password: '  rahasia  ',
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.password).toBe('  rahasia  ');
    }
  });

  it('rejects an empty username or password', () => {
    const result = loginSchema.safeParse({
      username: '   ',
      password: '',
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      const errors = result.error.flatten().fieldErrors;
      expect(errors.username?.[0]).toBe('Username wajib diisi.');
      expect(errors.password?.[0]).toBe('Password wajib diisi.');
    }
  });

  it('rejects an overly long username', () => {
    const result = loginSchema.safeParse({
      username: 'a'.repeat(51),
      password: 'rahasia',
    });

    expect(result.success).toBe(false);
  });
});
