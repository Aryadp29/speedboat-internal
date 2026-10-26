import { describe, expect, it } from 'vitest';

import { reportFilterSchema } from '@/features/reports/schemas';

describe('report filter schema', () => {
  it('accepts date-only values and a vessel filter', () => {
    expect(
      reportFilterSchema.parse({
        from: '2026-10-01',
        to: '2026-10-31',
        vesselId: 'vessel-1',
      }),
    ).toEqual({
      from: '2026-10-01',
      to: '2026-10-31',
      vesselId: 'vessel-1',
    });
  });

  it('falls back to undefined for invalid or empty values', () => {
    expect(
      reportFilterSchema.parse({
        from: '2026-02-30',
        to: '',
        vesselId: '',
      }),
    ).toEqual({
      from: undefined,
      to: undefined,
      vesselId: undefined,
    });
  });

  it('does not throw when the URL contains repeated values', () => {
    expect(
      reportFilterSchema.parse({
        from: ['2026-10-01'],
        to: '2026-10-31',
      }),
    ).toEqual({
      from: undefined,
      to: '2026-10-31',
      vesselId: undefined,
    });
  });
});
