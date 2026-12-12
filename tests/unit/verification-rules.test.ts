import { describe, expect, it } from 'vitest';

import {
  canCancelTrip,
  canReturnTrip,
  canVerifyTrip,
  hasCompleteTripReport,
} from '@/features/verification/rules';

const completeWaiting = {
  verificationStatus: 'menunggu' as const,
  driverFilledAt: new Date('2026-10-26T06:00:00Z'),
  crewFilledAt: new Date('2026-10-26T07:00:00Z'),
};

describe('trip verification rules', () => {
  it('requires both driver and crew reports before review', () => {
    expect(hasCompleteTripReport(completeWaiting)).toBe(true);
    expect(hasCompleteTripReport({ ...completeWaiting, driverFilledAt: null })).toBe(false);
    expect(hasCompleteTripReport({ ...completeWaiting, crewFilledAt: null })).toBe(false);
  });

  it('allows verification only for a complete waiting trip', () => {
    expect(canVerifyTrip(completeWaiting)).toBe(true);
    expect(canVerifyTrip({ ...completeWaiting, driverFilledAt: null })).toBe(false);
    expect(canVerifyTrip({ ...completeWaiting, verificationStatus: 'terverifikasi' })).toBe(false);
    expect(canVerifyTrip({ ...completeWaiting, verificationStatus: 'dikembalikan' })).toBe(false);
    expect(canVerifyTrip({ ...completeWaiting, verificationStatus: 'dibatalkan' })).toBe(false);
  });

  it('allows returning a complete waiting or verified trip', () => {
    expect(canReturnTrip(completeWaiting)).toBe(true);
    expect(canReturnTrip({ ...completeWaiting, verificationStatus: 'terverifikasi' })).toBe(true);
    expect(canReturnTrip({ ...completeWaiting, verificationStatus: 'dikembalikan' })).toBe(false);
    expect(canReturnTrip({ ...completeWaiting, verificationStatus: 'dibatalkan' })).toBe(false);
    expect(canReturnTrip({ ...completeWaiting, crewFilledAt: null })).toBe(false);
  });

  it('allows cancellation only before verification', () => {
    expect(canCancelTrip(completeWaiting)).toBe(true);
    expect(canCancelTrip({ ...completeWaiting, verificationStatus: 'dikembalikan' })).toBe(true);
    expect(canCancelTrip({ ...completeWaiting, verificationStatus: 'terverifikasi' })).toBe(false);
    expect(canCancelTrip({ ...completeWaiting, verificationStatus: 'dibatalkan' })).toBe(false);
  });
});
