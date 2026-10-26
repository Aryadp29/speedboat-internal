import { describe, expect, it } from 'vitest';

import { formatRupiah } from '@/lib/format';

describe('formatRupiah', () => {
  it('formats a whole amount with Indonesian thousands separators', () => {
    expect(formatRupiah(1_250_000)).toBe('Rp 1.250.000');
  });

  it('formats zero', () => {
    expect(formatRupiah(0)).toBe('Rp 0');
  });

  it('rounds fractional amounts', () => {
    expect(formatRupiah(1_000.4)).toBe('Rp 1.000');
  });

  it('rejects non-finite values', () => {
    expect(() => formatRupiah(Number.NaN)).toThrow(RangeError);
    expect(() => formatRupiah(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});
