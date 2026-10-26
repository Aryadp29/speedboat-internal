import { describe, expect, it } from 'vitest';

import {
  buildPredictionAccuracy,
  buildPredictionSummary,
  getPredictionAccuracyWindow,
  getPredictionHorizon,
} from '@/features/predictions/rules';
import type { PredictionForecastRow, PredictionSchedule } from '@/features/predictions/types';
import { formatDateOnly, parseDateOnly } from '@/lib/date';

const schedule: PredictionSchedule = {
  id: 'schedule-a',
  departureTime: '06:00',
  voyageNumber: 1,
  direction: 'berangkat',
  route: {
    origin: 'Makarti Jaya',
    destination: 'Palembang',
    fare: 100_000,
  },
};

function forecastRow(
  date: string,
  passengerCount: number,
  fuelLiters: number | null,
  estimatedRevenue: number | null,
  capacity: number | null,
): PredictionForecastRow {
  return {
    date: parseDateOnly(date),
    schedule,
    value: {
      passengerCount,
      fuelLiters,
      passengerBasis: 'schedule-weekday',
      fuelBasis: fuelLiters === null ? 'none' : 'schedule-weekday',
      passengerSampleCount: 2,
      fuelSampleCount: fuelLiters === null ? 0 : 2,
    },
    estimatedRevenue,
    vesselName: capacity === null ? null : 'Kapal A',
    capacity,
  };
}

describe('prediction ranges', () => {
  const today = parseDateOnly('2026-10-26');

  it('builds a seven-day horizon starting tomorrow', () => {
    const horizon = getPredictionHorizon(today);

    expect(formatDateOnly(horizon.from)).toBe('2026-10-27');
    expect(formatDateOnly(horizon.to)).toBe('2026-11-02');
  });

  it('builds a thirty-day accuracy window ending yesterday', () => {
    const window = getPredictionAccuracyWindow(today);

    expect(formatDateOnly(window.from)).toBe('2026-09-26');
    expect(formatDateOnly(window.to)).toBe('2026-10-25');
  });

  it('rejects invalid day counts', () => {
    expect(() => getPredictionHorizon(today, 0)).toThrow(RangeError);
    expect(() => getPredictionAccuracyWindow(today, 1.5)).toThrow(RangeError);
  });
});

describe('prediction summary', () => {
  it('sums demand, fuel, revenue, capacity, and gaps', () => {
    const summary = buildPredictionSummary([
      forecastRow('2026-10-27', 20, 10, 2_000_000, 32),
      forecastRow('2026-10-27', 35, null, null, 32),
      forecastRow('2026-10-28', 10, 5.5, 1_000_000, null),
    ]);

    expect(summary).toEqual({
      dayCount: 2,
      tripCount: 3,
      predictedPassengers: 65,
      predictedFuelLiters: 15.5,
      estimatedRevenue: 3_000_000,
      tripsWithoutFare: 1,
      tripsWithoutFuel: 1,
      knownCapacityCount: 2,
      overCapacityCount: 1,
      averagePassengersPerTrip: 21.67,
      occupancyPercent: 101.56,
    });
  });

  it('returns zeroes and no occupancy without rows', () => {
    expect(buildPredictionSummary([])).toEqual({
      dayCount: 0,
      tripCount: 0,
      predictedPassengers: 0,
      predictedFuelLiters: 0,
      estimatedRevenue: 0,
      tripsWithoutFare: 0,
      tripsWithoutFuel: 0,
      knownCapacityCount: 0,
      overCapacityCount: 0,
      averagePassengersPerTrip: 0,
      occupancyPercent: null,
    });
  });
});

describe('prediction accuracy', () => {
  it('matches stored predictions with actual verified passengers', () => {
    const result = buildPredictionAccuracy(
      [
        {
          targetDate: parseDateOnly('2026-10-20'),
          scheduleId: 'schedule-a',
          predictedPassengers: 18,
        },
        {
          targetDate: parseDateOnly('2026-10-21'),
          scheduleId: 'schedule-a',
          predictedPassengers: 25,
        },
        {
          targetDate: parseDateOnly('2026-10-22'),
          scheduleId: 'schedule-a',
          predictedPassengers: 12,
        },
      ],
      [
        {
          date: parseDateOnly('2026-10-20'),
          scheduleId: 'schedule-a',
          passengerCount: 20,
        },
        {
          date: parseDateOnly('2026-10-21'),
          scheduleId: 'schedule-a',
          passengerCount: 20,
        },
      ],
    );

    expect(result.comparedCount).toBe(2);
    expect(result.mae).toBe(3.5);
    expect(result.mape).toBe(17.5);
    expect(result.comparisons.map((comparison) => formatDateOnly(comparison.targetDate))).toEqual([
      '2026-10-21',
      '2026-10-20',
    ]);
    expect(result.comparisons[0]).toMatchObject({
      predictedPassengers: 25,
      actualPassengers: 20,
      absoluteError: 5,
      percentageError: 25,
    });
  });

  it('does not divide by zero when actual passengers are zero', () => {
    const result = buildPredictionAccuracy(
      [
        {
          targetDate: parseDateOnly('2026-10-20'),
          scheduleId: 'schedule-a',
          predictedPassengers: 5,
        },
      ],
      [
        {
          date: parseDateOnly('2026-10-20'),
          scheduleId: 'schedule-a',
          passengerCount: 0,
        },
      ],
    );

    expect(result.mae).toBe(5);
    expect(result.mape).toBeNull();
    expect(result.comparisons[0].percentageError).toBeNull();
  });
});
