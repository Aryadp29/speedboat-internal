import { describe, expect, it } from 'vitest';

import { getUserChangeRuleError } from '@/features/users/rules';

const baseInput = {
  actorId: 'owner-1',
  targetId: 'owner-2',
  targetRole: 'owner' as const,
  targetActive: true,
  nextRole: 'owner' as const,
  nextActive: true,
  activeOwnerCount: 2,
};

describe('user change rules', () => {
  it('allows an owner to change another account when an owner remains', () => {
    expect(getUserChangeRuleError(baseInput)).toBeNull();
  });

  it('prevents an owner from deactivating their own account', () => {
    expect(
      getUserChangeRuleError({
        ...baseInput,
        targetId: 'owner-1',
        nextActive: false,
      }),
    ).toBe('Anda tidak dapat menonaktifkan akun sendiri.');
  });

  it('prevents an owner from changing their own role', () => {
    expect(
      getUserChangeRuleError({
        ...baseInput,
        targetId: 'owner-1',
        nextRole: 'sopir',
      }),
    ).toBe('Anda tidak dapat mengubah role akun sendiri.');
  });

  it('prevents removing the last active owner', () => {
    expect(
      getUserChangeRuleError({
        ...baseInput,
        targetId: 'owner-2',
        activeOwnerCount: 1,
        nextRole: 'abk',
      }),
    ).toBe('Minimal harus ada satu akun owner yang aktif.');
  });

  it('allows editing a non-owner account without an owner count concern', () => {
    expect(
      getUserChangeRuleError({
        ...baseInput,
        targetId: 'crew-1',
        targetRole: 'abk',
        nextRole: 'abk',
        nextActive: false,
        activeOwnerCount: 1,
      }),
    ).toBeNull();
  });
});
