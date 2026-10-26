import { describe, expect, it } from 'vitest';

import { getRoleHome, getRoleLabel } from '@/server/auth/roles';

describe('role helpers', () => {
  it('maps every role to its home route', () => {
    expect(getRoleHome('owner')).toBe('/owner');
    expect(getRoleHome('sopir')).toBe('/sopir');
    expect(getRoleHome('abk')).toBe('/abk');
  });

  it('returns Indonesian role labels', () => {
    expect(getRoleLabel('owner')).toBe('Owner');
    expect(getRoleLabel('sopir')).toBe('Sopir');
    expect(getRoleLabel('abk')).toBe('ABK');
  });
});
