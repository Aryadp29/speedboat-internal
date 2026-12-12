import { describe, expect, it } from 'vitest';

import {
  canEditDriverReport,
  deriveCompleteness,
  hasVoyageOperationalData,
  parseVoyageDateParam,
  summarizeVoyageCompleteness,
  type OperationalTripRecord,
} from '@/features/voyages/rules';
import { formatDateOnly, parseDateOnly } from '@/lib/date';

const blankTrip: OperationalTripRecord = {
  actualDeparture: null,
  actualArrival: null,
  issueNotes: null,
  driverFilledAt: null,
  passengerCount: null,
  crewFilledAt: null,
  verifiedAt: null,
  verificationStatus: 'menunggu',
  _count: {
    expenses: 0,
    revenues: 0,
  },
};

describe('voyage assignment rules', () => {
  it('keeps an untouched voyage editable', () => {
    expect(hasVoyageOperationalData([blankTrip])).toBe(false);
    expect(hasVoyageOperationalData([])).toBe(false);
  });

  it.each([
    ['actual departure', { actualDeparture: new Date('2026-10-26T06:00:00Z') }],
    ['actual arrival', { actualArrival: new Date('2026-10-26T07:00:00Z') }],
    ['issue notes', { issueNotes: 'Cuaca buruk' }],
    ['driver completion', { driverFilledAt: new Date('2026-10-26T08:00:00Z') }],
    ['passenger count', { passengerCount: 20 }],
    ['crew completion', { crewFilledAt: new Date('2026-10-26T08:00:00Z') }],
    ['verification timestamp', { verifiedAt: new Date('2026-10-26T09:00:00Z') }],
    ['verified status', { verificationStatus: 'terverifikasi' as const }],
    ['returned status', { verificationStatus: 'dikembalikan' as const }],
    ['cancelled status', { verificationStatus: 'dibatalkan' as const }],
    ['expenses', { _count: { expenses: 1, revenues: 0 } }],
    ['revenue', { _count: { expenses: 0, revenues: 1 } }],
  ])('locks the voyage when it has %s', (_label, change) => {
    expect(hasVoyageOperationalData([{ ...blankTrip, ...change }])).toBe(true);
  });
});

describe('trip completeness', () => {
  it('computes completeness from driver and crew input', () => {
    expect(deriveCompleteness({ driverFilled: false, crewFilled: false })).toBe('belum');
    expect(deriveCompleteness({ driverFilled: true, crewFilled: false })).toBe('sebagian');
    expect(deriveCompleteness({ driverFilled: false, crewFilled: true })).toBe('sebagian');
    expect(deriveCompleteness({ driverFilled: true, crewFilled: true })).toBe('lengkap');
  });

  it('summarizes the completeness of all trips in a voyage', () => {
    expect(summarizeVoyageCompleteness([])).toBe('belum');
    expect(
      summarizeVoyageCompleteness([
        { completenessStatus: 'belum' },
        { completenessStatus: 'belum' },
      ]),
    ).toBe('belum');
    expect(
      summarizeVoyageCompleteness([
        { completenessStatus: 'lengkap' },
        { completenessStatus: 'belum' },
      ]),
    ).toBe('sebagian');
    expect(
      summarizeVoyageCompleteness([
        { completenessStatus: 'lengkap' },
        { completenessStatus: 'lengkap' },
      ]),
    ).toBe('lengkap');
  });
});

describe('driver report rules', () => {
  it('allows corrections until the owner verifies the trip', () => {
    expect(canEditDriverReport('menunggu')).toBe(true);
    expect(canEditDriverReport('dikembalikan')).toBe(true);
    expect(canEditDriverReport('terverifikasi')).toBe(false);
    expect(canEditDriverReport('dibatalkan')).toBe(false);
  });
});

describe('voyage date parameter', () => {
  it('uses a valid date and falls back for missing or invalid values', () => {
    const fallback = parseDateOnly('2026-10-26');

    expect(formatDateOnly(parseVoyageDateParam('2026-11-01', fallback))).toBe('2026-11-01');
    expect(formatDateOnly(parseVoyageDateParam(undefined, fallback))).toBe('2026-10-26');
    expect(formatDateOnly(parseVoyageDateParam('2026-02-30', fallback))).toBe('2026-10-26');
    expect(formatDateOnly(parseVoyageDateParam('besok', fallback))).toBe('2026-10-26');
  });
});
