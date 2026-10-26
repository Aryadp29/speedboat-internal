import { describe, expect, it } from 'vitest';

import { isMaintenanceDateInFuture, sumMaintenanceCosts } from '@/features/maintenance/rules';

describe('maintenance rules', () => {
  it('allows today and past dates but rejects future dates', () => {
    const today = new Date('2026-10-26T00:00:00.000Z');

    expect(isMaintenanceDateInFuture(new Date('2026-10-25T00:00:00.000Z'), today)).toBe(false);
    expect(isMaintenanceDateInFuture(today, today)).toBe(false);
    expect(isMaintenanceDateInFuture(new Date('2026-10-27T00:00:00.000Z'), today)).toBe(true);
  });

  it('sums maintenance costs including zero values', () => {
    expect(sumMaintenanceCosts([])).toBe(0);
    expect(sumMaintenanceCosts([{ cost: 850_000 }, { cost: 450_000 }, { cost: 0 }])).toBe(
      1_300_000,
    );
  });
});
