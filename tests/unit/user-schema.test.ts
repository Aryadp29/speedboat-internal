import { describe, expect, it } from 'vitest';

import { createUserSchema, updateUserSchema } from '@/features/users/schemas';

const validCreateInput = {
  name: 'Pengguna Uji',
  username: 'Pengguna.Uji',
  role: 'abk',
  phone: '0812 3456 7890',
  password: 'rahasia123',
  confirmPassword: 'rahasia123',
};

describe('user schemas', () => {
  it('normalizes usernames and accepts a valid new account', () => {
    const result = createUserSchema.safeParse(validCreateInput);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.username).toBe('pengguna.uji');
      expect(result.data.phone).toBe('0812 3456 7890');
    }
  });

  it('turns an empty phone number into null', () => {
    const result = createUserSchema.safeParse({ ...validCreateInput, phone: '   ' });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.phone).toBeNull();
    }
  });

  it('rejects a short password and mismatched confirmation', () => {
    const shortPassword = createUserSchema.safeParse({
      ...validCreateInput,
      password: 'pendek',
      confirmPassword: 'pendek',
    });
    const mismatch = createUserSchema.safeParse({
      ...validCreateInput,
      confirmPassword: 'berbeda123',
    });

    expect(shortPassword.success).toBe(false);
    expect(mismatch.success).toBe(false);
    if (!mismatch.success) {
      expect(mismatch.error.flatten().fieldErrors.confirmPassword?.[0]).toBe(
        'Konfirmasi password tidak sama.',
      );
    }
  });

  it('rejects an unknown role and invalid phone', () => {
    const invalidRole = createUserSchema.safeParse({ ...validCreateInput, role: 'admin' });
    const invalidPhone = createUserSchema.safeParse({ ...validCreateInput, phone: 'abc' });

    expect(invalidRole.success).toBe(false);
    expect(invalidPhone.success).toBe(false);
  });

  it('allows an edit without changing the password', () => {
    const result = updateUserSchema.safeParse({
      id: 'user-1',
      name: 'Pengguna Uji',
      username: 'pengguna.uji',
      role: 'sopir',
      phone: '',
      active: true,
      password: '',
      confirmPassword: '',
    });

    expect(result.success).toBe(true);
  });

  it('requires matching confirmation when a new password is supplied', () => {
    const result = updateUserSchema.safeParse({
      id: 'user-1',
      name: 'Pengguna Uji',
      username: 'pengguna.uji',
      role: 'sopir',
      phone: '',
      active: true,
      password: 'passwordbaru',
      confirmPassword: '',
    });

    expect(result.success).toBe(false);
  });
});
