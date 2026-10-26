import { describe, expect, it } from 'vitest';

import { assignVoyageSchema, driverTripReportSchema } from '@/features/voyages/schemas';

const validAssignment = {
  voyageId: 'voyage-1',
  vesselId: 'vessel-1',
  driverId: 'driver-1',
  crewIds: ['crew-1', 'crew-2'],
  recorderId: 'crew-1',
};

describe('voyage assignment schema', () => {
  it('accepts a vessel, driver, two crew members, and one recorder', () => {
    const result = assignVoyageSchema.safeParse(validAssignment);

    expect(result.success).toBe(true);
  });

  it('requires two to three unique crew members', () => {
    expect(assignVoyageSchema.safeParse({ ...validAssignment, crewIds: ['crew-1'] }).success).toBe(
      false,
    );
    expect(
      assignVoyageSchema.safeParse({
        ...validAssignment,
        crewIds: ['crew-1', 'crew-2', 'crew-3', 'crew-4'],
      }).success,
    ).toBe(false);
    expect(
      assignVoyageSchema.safeParse({
        ...validAssignment,
        crewIds: ['crew-1', 'crew-1'],
      }).success,
    ).toBe(false);
  });

  it('requires the recorder to be one of the selected crew members', () => {
    const result = assignVoyageSchema.safeParse({
      ...validAssignment,
      recorderId: 'crew-3',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.recorderId?.[0]).toBe(
        'Pencatat harus termasuk ABK yang dipilih.',
      );
    }
  });
});

describe('driver trip report schema', () => {
  it('parses WIB times into absolute dates and normalizes empty notes', () => {
    const result = driverTripReportSchema.safeParse({
      tripId: 'trip-1',
      actualDeparture: '2026-10-26T06:10',
      actualArrival: '2026-10-26T12:05',
      issueNotes: '   ',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.actualDeparture.toISOString()).toBe('2026-10-25T23:10:00.000Z');
      expect(result.data.actualArrival.toISOString()).toBe('2026-10-26T05:05:00.000Z');
      expect(result.data.issueNotes).toBeNull();
    }
  });

  it('rejects a missing or invalid time', () => {
    const missing = driverTripReportSchema.safeParse({
      tripId: 'trip-1',
      actualDeparture: '',
      actualArrival: '2026-10-26T12:05',
      issueNotes: '',
    });
    const invalid = driverTripReportSchema.safeParse({
      tripId: 'trip-1',
      actualDeparture: '26/10/2026 06:10',
      actualArrival: '2026-10-26T12:05',
      issueNotes: '',
    });

    expect(missing.success).toBe(false);
    expect(invalid.success).toBe(false);
  });

  it('requires the arrival time to be after departure', () => {
    const result = driverTripReportSchema.safeParse({
      tripId: 'trip-1',
      actualDeparture: '2026-10-26T12:05',
      actualArrival: '2026-10-26T06:10',
      issueNotes: 'Gelombang tinggi',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.actualArrival?.[0]).toBe(
        'Waktu tiba harus setelah waktu berangkat.',
      );
    }
  });

  it('limits issue notes to 1.000 characters', () => {
    const result = driverTripReportSchema.safeParse({
      tripId: 'trip-1',
      actualDeparture: '2026-10-26T06:10',
      actualArrival: '2026-10-26T12:05',
      issueNotes: 'x'.repeat(1001),
    });

    expect(result.success).toBe(false);
  });
});
