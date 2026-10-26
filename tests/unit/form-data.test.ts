import { describe, expect, it } from 'vitest';

import { getFormBoolean, getFormString, getFormStrings } from '@/lib/form-data';

describe('form data helpers', () => {
  it('reads string values and falls back to empty strings', () => {
    const data = new FormData();
    data.set('name', 'Kapal Uji');

    expect(getFormString(data, 'name')).toBe('Kapal Uji');
    expect(getFormString(data, 'missing')).toBe('');
  });

  it('reads checkbox and hidden boolean values', () => {
    const checked = new FormData();
    checked.set('active', 'on');
    const hiddenTrue = new FormData();
    hiddenTrue.set('active', 'true');
    const hiddenFalse = new FormData();
    hiddenFalse.set('active', 'false');

    expect(getFormBoolean(checked, 'active')).toBe(true);
    expect(getFormBoolean(hiddenTrue, 'active')).toBe(true);
    expect(getFormBoolean(hiddenFalse, 'active')).toBe(false);
    expect(getFormBoolean(new FormData(), 'active')).toBe(false);
  });

  it('reads repeated checkbox values as strings', () => {
    const data = new FormData();
    data.append('crewIds', 'user-1');
    data.append('crewIds', 'user-2');

    expect(getFormStrings(data, 'crewIds')).toEqual(['user-1', 'user-2']);
    expect(getFormStrings(data, 'missing')).toEqual([]);
  });
});
