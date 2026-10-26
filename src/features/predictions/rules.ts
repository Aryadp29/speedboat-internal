import { addDays, formatDateOnly } from '@/lib/date';

import type {
  PredictionAccuracyActual,
  PredictionAccuracyComparison,
  PredictionAccuracyPrediction,
  PredictionAccuracyResult,
  PredictionForecastRow,
  PredictionHorizon,
  PredictionSummary,
} from './types';

export const PREDICTION_HORIZON_DAYS = 7;
export const PREDICTION_ACCURACY_WINDOW_DAYS = 30;
export const PREDICTION_HISTORY_DAYS = 180;

function round(value: number, fractionDigits: number): number {
  const factor = 10 ** fractionDigits;

  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function assertPositiveDays(days: number): void {
  if (!Number.isInteger(days) || days < 1) {
    throw new RangeError('Jumlah hari prediksi harus bilangan bulat positif');
  }
}

/**
 * Forecasts are made for tomorrow through the end of the horizon. A stored
 * forecast is therefore the last update made while the target was still in
 * the future, which makes the later actual comparison meaningful.
 */
export function getPredictionHorizon(
  today: Date,
  days = PREDICTION_HORIZON_DAYS,
): PredictionHorizon {
  assertPositiveDays(days);

  return {
    from: addDays(today, 1),
    to: addDays(today, days),
  };
}

/** The evaluation window ends yesterday because today's data is not final yet. */
export function getPredictionAccuracyWindow(
  today: Date,
  days = PREDICTION_ACCURACY_WINDOW_DAYS,
): PredictionHorizon {
  assertPositiveDays(days);

  return {
    from: addDays(today, -days),
    to: addDays(today, -1),
  };
}

export function buildPredictionSummary(rows: PredictionForecastRow[]): PredictionSummary {
  const dates = new Set<string>();
  let predictedPassengers = 0;
  let predictedFuelLiters = 0;
  let estimatedRevenue = 0;
  let tripsWithoutFare = 0;
  let tripsWithoutFuel = 0;
  let knownCapacityCount = 0;
  let capacityTotal = 0;
  let overCapacityCount = 0;

  for (const row of rows) {
    dates.add(formatDateOnly(row.date));
    predictedPassengers += row.value.passengerCount;

    if (row.value.fuelLiters === null) {
      tripsWithoutFuel += 1;
    } else {
      predictedFuelLiters += row.value.fuelLiters;
    }

    if (row.estimatedRevenue === null) {
      tripsWithoutFare += 1;
    } else {
      estimatedRevenue += row.estimatedRevenue;
    }

    if (row.capacity !== null && row.capacity > 0) {
      knownCapacityCount += 1;
      capacityTotal += row.capacity;

      if (row.value.passengerCount > row.capacity) {
        overCapacityCount += 1;
      }
    }
  }

  return {
    dayCount: dates.size,
    tripCount: rows.length,
    predictedPassengers,
    predictedFuelLiters: round(predictedFuelLiters, 2),
    estimatedRevenue,
    tripsWithoutFare,
    tripsWithoutFuel,
    knownCapacityCount,
    overCapacityCount,
    averagePassengersPerTrip: rows.length > 0 ? round(predictedPassengers / rows.length, 2) : 0,
    occupancyPercent:
      capacityTotal > 0 ? round((predictedPassengers / capacityTotal) * 100, 2) : null,
  };
}

export function buildPredictionAccuracy(
  predictions: PredictionAccuracyPrediction[],
  actuals: PredictionAccuracyActual[],
): PredictionAccuracyResult {
  const actualByDateAndSchedule = new Map<string, number>();

  for (const actual of actuals) {
    actualByDateAndSchedule.set(
      `${formatDateOnly(actual.date)}|${actual.scheduleId}`,
      actual.passengerCount,
    );
  }

  const comparisons: PredictionAccuracyComparison[] = [];

  for (const prediction of predictions) {
    const actual = actualByDateAndSchedule.get(
      `${formatDateOnly(prediction.targetDate)}|${prediction.scheduleId}`,
    );

    if (actual === undefined) {
      continue;
    }

    const absoluteError = Math.abs(prediction.predictedPassengers - actual);

    comparisons.push({
      targetDate: prediction.targetDate,
      scheduleId: prediction.scheduleId,
      predictedPassengers: prediction.predictedPassengers,
      actualPassengers: actual,
      absoluteError,
      percentageError: actual > 0 ? round((absoluteError / actual) * 100, 1) : null,
    });
  }

  comparisons.sort(
    (left, right) =>
      right.targetDate.getTime() - left.targetDate.getTime() ||
      left.scheduleId.localeCompare(right.scheduleId),
  );

  const mae =
    comparisons.length > 0
      ? round(
          comparisons.reduce((total, comparison) => total + comparison.absoluteError, 0) /
            comparisons.length,
          2,
        )
      : null;
  const percentageComparisons = comparisons.filter(
    (comparison) => comparison.percentageError !== null,
  );
  const mape =
    percentageComparisons.length > 0
      ? round(
          percentageComparisons.reduce(
            (total, comparison) => total + (comparison.percentageError ?? 0),
            0,
          ) / percentageComparisons.length,
          1,
        )
      : null;

  return {
    comparedCount: comparisons.length,
    mae,
    mape,
    comparisons,
  };
}
