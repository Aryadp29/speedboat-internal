import { describe, expect, it } from 'vitest';

import { calculatePassengerRevenue } from '@/features/revenue/calculate';

describe('passenger revenue calculation', () => {
  it('multiplies passenger count by the route fare', () => {
    expect(calculatePassengerRevenue(24, 100_000)).toBe(2_400_000);
    expect(calculatePassengerRevenue(0, 100_000)).toBe(0);
  });

  it('returns null when the route has no fare', () => {
    expect(calculatePassengerRevenue(24, null)).toBeNull();
  });

  it('rejects invalid counts and fares', () => {
    expect(() => calculatePassengerRevenue(-1, 100_000)).toThrow(RangeError);
    expect(() => calculatePassengerRevenue(1.5, 100_000)).toThrow(RangeError);
    expect(() => calculatePassengerRevenue(10, -1)).toThrow(RangeError);
  });
});
