import { describe, expect, it } from 'vitest';

import { formatDecimal, formatPercent, formatRupiah, formatRupiahCompact } from '@/lib/format';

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

describe('report number formatting', () => {
  it('formats chart amounts compactly', () => {
    expect(formatRupiahCompact(0)).toBe('Rp 0');
    expect(formatRupiahCompact(4_700_000)).toContain('Rp');
    expect(formatRupiahCompact(4_700_000)).toContain('jt');
  });

  it('formats decimals and percentages with Indonesian separators', () => {
    expect(formatDecimal(1_250)).toBe('1.250');
    expect(formatDecimal(17.5)).toBe('17,5');
    expect(formatDecimal(17.56)).toBe('17,6');
    expect(formatPercent(67.31)).toBe('67,3%');
  });

  it('rejects non-finite report values', () => {
    expect(() => formatRupiahCompact(Number.NaN)).toThrow(RangeError);
    expect(() => formatDecimal(Number.POSITIVE_INFINITY)).toThrow(RangeError);
    expect(() => formatPercent(Number.NaN)).toThrow(RangeError);
  });
});
