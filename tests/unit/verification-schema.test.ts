import { describe, expect, it } from 'vitest';

import { returnTripSchema, verifyTripSchema } from '@/features/verification/schemas';

describe('trip verification schema', () => {
  it('requires a trip identifier', () => {
    expect(verifyTripSchema.safeParse({ tripId: 'trip-1' }).success).toBe(true);
    expect(verifyTripSchema.safeParse({ tripId: '' }).success).toBe(false);
  });

  it('trims a return note and stores the reason', () => {
    const result = returnTripSchema.safeParse({
      tripId: 'trip-1',
      notes: '  Nominal BBM perlu diperiksa.  ',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.notes).toBe('Nominal BBM perlu diperiksa.');
    }
  });

  it('rejects an empty or excessively long return note', () => {
    expect(returnTripSchema.safeParse({ tripId: 'trip-1', notes: '   ' }).success).toBe(false);
    expect(returnTripSchema.safeParse({ tripId: 'trip-1', notes: 'ab' }).success).toBe(false);
    expect(returnTripSchema.safeParse({ tripId: 'trip-1', notes: 'x'.repeat(1001) }).success).toBe(
      false,
    );
  });
});
