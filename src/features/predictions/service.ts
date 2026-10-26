import 'server-only';

import { formatDateOnly } from '@/lib/date';
import { calculatePassengerRevenue } from '@/features/revenue/calculate';

import {
  createWeightedAverageForecastModel,
  PREDICTION_METHOD,
  PREDICTION_METHOD_LABEL,
} from './model';
import {
  listPredictionHistory,
  listPredictionSchedules,
  listPredictionVoyages,
  listStoredPredictions,
  savePredictions,
  type PredictionHistoryRow,
} from './queries';
import {
  buildPredictionAccuracy,
  buildPredictionSummary,
  getPredictionAccuracyWindow,
  getPredictionHorizon,
} from './rules';
import type {
  OwnerPredictionView,
  PredictionAccuracyActual,
  PredictionAccuracyRow,
  PredictionForecastRow,
  PredictionObservation,
} from './types';

function getFuelLiters(row: PredictionHistoryRow): number | null {
  const fuelExpenses = row.expenses.filter((expense) => expense.liters !== null);

  if (fuelExpenses.length === 0) {
    return null;
  }

  return fuelExpenses.reduce((total, expense) => total + Number(expense.liters ?? 0), 0);
}

function toObservation(row: PredictionHistoryRow): PredictionObservation {
  return {
    date: row.date,
    scheduleId: row.scheduleId,
    passengerCount: row.passengerCount ?? 0,
    fuelLiters: getFuelLiters(row),
    isDummy: row.isDummy,
  };
}

function enumerateDates(from: Date, to: Date): Date[] {
  const dates: Date[] = [];

  for (
    let date = from;
    date.getTime() <= to.getTime();
    date = new Date(date.getTime() + 86_400_000)
  ) {
    dates.push(date);
  }

  return dates;
}

function getVoyageKey(date: Date, voyageNumber: number): string {
  return `${formatDateOnly(date)}|${voyageNumber}`;
}

export async function getOwnerPredictionView(today: Date): Promise<OwnerPredictionView> {
  const horizon = getPredictionHorizon(today);
  const accuracyWindow = getPredictionAccuracyWindow(today);
  const [schedules, historyRows, storedPredictions] = await Promise.all([
    listPredictionSchedules(),
    listPredictionHistory(today),
    listStoredPredictions(accuracyWindow.from, accuracyWindow.to, PREDICTION_METHOD),
  ]);

  const observations = historyRows.map(toObservation);
  const model = createWeightedAverageForecastModel(observations, today);
  const targetDates = enumerateDates(horizon.from, horizon.to);
  const derivedFromDummyOnly =
    observations.length > 0 && observations.every((observation) => observation.isDummy);

  const rawRows = targetDates.flatMap((date) =>
    schedules.map((schedule) => {
      const value = model.predict({ date, scheduleId: schedule.id });

      return {
        date,
        schedule,
        value,
        estimatedRevenue: calculatePassengerRevenue(value.passengerCount, schedule.route.fare),
      };
    }),
  );

  if (rawRows.length > 0 && observations.length > 0) {
    await savePredictions(
      rawRows.map((row) => ({
        targetDate: row.date,
        scheduleId: row.schedule.id,
        predictedPassengers: row.value.passengerCount,
        predictedFuelLiters: row.value.fuelLiters,
        method: model.method,
        isDummy: derivedFromDummyOnly,
      })),
    );
  }

  const voyages = await listPredictionVoyages(targetDates);
  const voyagesByKey = new Map(
    voyages.map((voyage) => [getVoyageKey(voyage.date, voyage.voyageNumber), voyage]),
  );
  const rows: PredictionForecastRow[] = rawRows.map((row) => {
    const voyage = voyagesByKey.get(getVoyageKey(row.date, row.schedule.voyageNumber));

    return {
      ...row,
      vesselName: voyage?.vessel?.name ?? null,
      capacity: voyage?.vessel?.capacity ?? null,
    };
  });

  const actuals: PredictionAccuracyActual[] = observations.map((observation) => ({
    date: observation.date,
    scheduleId: observation.scheduleId,
    passengerCount: observation.passengerCount,
  }));
  const accuracyResult = buildPredictionAccuracy(storedPredictions, actuals);
  const storedByKey = new Map(
    storedPredictions.map((prediction) => [
      `${formatDateOnly(prediction.targetDate)}|${prediction.scheduleId}`,
      prediction,
    ]),
  );
  const accuracyRows: PredictionAccuracyRow[] = accuracyResult.comparisons.flatMap((comparison) => {
    const stored = storedByKey.get(
      `${formatDateOnly(comparison.targetDate)}|${comparison.scheduleId}`,
    );

    if (!stored) {
      return [];
    }

    return [
      {
        ...comparison,
        schedule: stored.schedule,
      },
    ];
  });

  return {
    today,
    horizon,
    accuracyWindow,
    method: model.method,
    methodLabel: PREDICTION_METHOD_LABEL,
    historyObservationCount: observations.length,
    hasHistory: observations.length > 0,
    schedules,
    rows,
    summary: buildPredictionSummary(rows),
    accuracy: {
      comparedCount: accuracyResult.comparedCount,
      mae: accuracyResult.mae,
      mape: accuracyResult.mape,
      rows: accuracyRows,
    },
  };
}
