import { describe, expect, it } from 'vitest';

import {
  getWorkerTripState,
  summarizeWorkerDay,
  summarizeWorkerExpenses,
  workerPartnerLabel,
} from '@/features/voyages/dashboard';

const filled = new Date('2026-10-27T00:00:00.000Z');

function trip(overrides: {
  driverFilledAt?: Date | null;
  crewFilledAt?: Date | null;
  verificationStatus?: 'menunggu' | 'terverifikasi' | 'dikembalikan' | 'dibatalkan';
}) {
  return {
    driverFilledAt: overrides.driverFilledAt ?? null,
    crewFilledAt: overrides.crewFilledAt ?? null,
    verificationStatus: overrides.verificationStatus ?? ('menunggu' as const),
  };
}

describe('worker dashboard rules', () => {
  it('menentukan status dari sudut pandang sopir dan ABK', () => {
    const empty = trip({});
    const driverOnly = trip({ driverFilledAt: filled });
    const complete = trip({ driverFilledAt: filled, crewFilledAt: filled });
    const returned = trip({
      driverFilledAt: filled,
      crewFilledAt: filled,
      verificationStatus: 'dikembalikan',
    });
    const verified = trip({
      driverFilledAt: filled,
      crewFilledAt: filled,
      verificationStatus: 'terverifikasi',
    });
    const cancelled = trip({
      driverFilledAt: filled,
      crewFilledAt: filled,
      verificationStatus: 'dibatalkan',
    });

    expect(getWorkerTripState(empty, 'sopir')).toBe('needs-input');
    expect(getWorkerTripState(empty, 'abk')).toBe('needs-input');
    expect(getWorkerTripState(driverOnly, 'sopir')).toBe('waiting-partner');
    expect(getWorkerTripState(driverOnly, 'abk')).toBe('needs-input');
    expect(getWorkerTripState(complete, 'sopir')).toBe('ready');
    expect(getWorkerTripState(complete, 'abk')).toBe('ready');
    expect(getWorkerTripState(returned, 'abk')).toBe('returned');
    expect(getWorkerTripState(verified, 'sopir')).toBe('verified');
    expect(getWorkerTripState(cancelled, 'sopir')).toBe('cancelled');
    expect(getWorkerTripState(cancelled, 'abk')).toBe('cancelled');
  });

  it('menghitung ringkasan harian tanpa tumpang tindih', () => {
    const summary = summarizeWorkerDay(
      [
        trip({}),
        trip({ crewFilledAt: filled }),
        trip({ driverFilledAt: filled, crewFilledAt: filled }),
        trip({
          driverFilledAt: filled,
          crewFilledAt: filled,
          verificationStatus: 'dikembalikan',
        }),
        trip({
          driverFilledAt: filled,
          crewFilledAt: filled,
          verificationStatus: 'terverifikasi',
        }),
        trip({
          driverFilledAt: filled,
          crewFilledAt: filled,
          verificationStatus: 'dibatalkan',
        }),
      ],
      'abk',
    );

    expect(summary).toEqual({
      tripCount: 6,
      needsInput: 1,
      waitingPartner: 1,
      readyForReview: 1,
      returned: 1,
      verified: 1,
      cancelled: 1,
    });
  });

  it('memberi label pasangan sesuai role', () => {
    expect(workerPartnerLabel('sopir')).toBe('ABK');
    expect(workerPartnerLabel('abk')).toBe('Sopir');
  });

  it('menjumlahkan biaya BBM dan biaya lain', () => {
    const summary = summarizeWorkerExpenses([
      { type: 'bbm', amount: 150_000, liters: '12.5' },
      { type: 'bbm', amount: 50_000, liters: null },
      { type: 'lainnya', amount: 25_000, liters: null },
    ]);

    expect(summary).toEqual({
      fuelCost: 200_000,
      otherCost: 25_000,
      totalCost: 225_000,
      fuelLiters: 12.5,
    });
  });
});
