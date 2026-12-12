import { describe, expect, it } from 'vitest';

import { canEditCrewReport, sumExpenseAmounts } from '@/features/expenses/rules';

describe('crew expense rules', () => {
  it('allows corrections until the owner verifies the trip', () => {
    expect(canEditCrewReport('menunggu')).toBe(true);
    expect(canEditCrewReport('dikembalikan')).toBe(true);
    expect(canEditCrewReport('terverifikasi')).toBe(false);
    expect(canEditCrewReport('dibatalkan')).toBe(false);
  });

  it('sums active expense amounts', () => {
    expect(sumExpenseAmounts([])).toBe(0);
    expect(sumExpenseAmounts([{ amount: 100_000 }, { amount: 25_000 }])).toBe(125_000);
  });
});
