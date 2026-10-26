import { describe, expect, it } from 'vitest';

import {
  createWeightedAverageForecastModel,
  PREDICTION_METHOD,
} from '@/features/predictions/model';
import type { PredictionObservation } from '@/features/predictions/types';
import { parseDateOnly } from '@/lib/date';

function observation(
  date: string,
  scheduleId: string,
  passengerCount: number,
  fuelLiters: number | null = null,
  isDummy = false,
): PredictionObservation {
  return {
    date: parseDateOnly(date),
    scheduleId,
    passengerCount,
    fuelLiters,
    isDummy,
  };
}

const referenceDate = parseDateOnly('2026-10-26');

describe('weighted prediction model', () => {
  it('weights recent observations more heavily', () => {
    const model = createWeightedAverageForecastModel(
      [
        observation('2026-10-19', 'schedule-a', 10, 10),
        observation('2026-10-05', 'schedule-a', 30, 30),
      ],
      referenceDate,
    );
    const result = model.predict({
      date: parseDateOnly('2026-11-02'),
      scheduleId: 'schedule-a',
    });

    expect(model.method).toBe(PREDICTION_METHOD);
    expect(result).toMatchObject({
      passengerCount: 17,
      fuelLiters: 16.67,
      passengerBasis: 'schedule-weekday',
      fuelBasis: 'schedule-weekday',
      passengerSampleCount: 2,
      fuelSampleCount: 2,
    });
  });

  it('falls back to schedule, weekday, then overall history', () => {
    const scheduleFallback = createWeightedAverageForecastModel(
      [observation('2026-10-19', 'schedule-a', 20), observation('2026-10-20', 'schedule-a', 20)],
      referenceDate,
    );
    const weekdayFallback = createWeightedAverageForecastModel(
      [observation('2026-10-20', 'schedule-a', 24)],
      referenceDate,
    );
    const overallFallback = createWeightedAverageForecastModel(
      [observation('2026-10-19', 'schedule-a', 28)],
      referenceDate,
    );

    expect(
      scheduleFallback.predict({
        date: parseDateOnly('2026-10-30'),
        scheduleId: 'schedule-a',
      }),
    ).toMatchObject({
      passengerCount: 20,
      passengerBasis: 'schedule',
    });

    expect(
      weekdayFallback.predict({
        date: parseDateOnly('2026-10-27'),
        scheduleId: 'schedule-b',
      }),
    ).toMatchObject({
      passengerCount: 24,
      passengerBasis: 'weekday',
    });

    expect(
      overallFallback.predict({
        date: parseDateOnly('2026-10-28'),
        scheduleId: 'schedule-b',
      }),
    ).toMatchObject({
      passengerCount: 28,
      passengerBasis: 'overall',
    });
  });

  it('returns an empty forecast when no usable history exists', () => {
    const model = createWeightedAverageForecastModel([], referenceDate);
    const result = model.predict({
      date: parseDateOnly('2026-11-02'),
      scheduleId: 'schedule-a',
    });

    expect(result).toEqual({
      passengerCount: 0,
      fuelLiters: null,
      passengerBasis: 'none',
      fuelBasis: 'none',
      passengerSampleCount: 0,
      fuelSampleCount: 0,
    });
  });

  it('ignores observations after the reference date', () => {
    const model = createWeightedAverageForecastModel(
      [observation('2026-10-27', 'schedule-a', 50)],
      referenceDate,
    );
    const result = model.predict({
      date: parseDateOnly('2026-11-02'),
      scheduleId: 'schedule-a',
    });

    expect(result.passengerBasis).toBe('none');
    expect(result.passengerCount).toBe(0);
  });
});
