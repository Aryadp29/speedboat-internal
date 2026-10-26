import 'server-only';

import { Prisma } from '@prisma/client';

import { prisma } from '@/server/db';
import { addDays } from '@/lib/date';

import { PREDICTION_HISTORY_DAYS } from './rules';

const predictionScheduleSelect = {
  id: true,
  departureTime: true,
  voyageNumber: true,
  direction: true,
  route: {
    select: {
      origin: true,
      destination: true,
      fare: true,
    },
  },
} satisfies Prisma.ScheduleSelect;

const predictionHistorySelect = {
  date: true,
  scheduleId: true,
  passengerCount: true,
  isDummy: true,
  expenses: {
    where: {
      type: 'bbm',
      voidedAt: null,
    },
    select: {
      liters: true,
    },
  },
} satisfies Prisma.TripSelect;

const storedPredictionSelect = {
  targetDate: true,
  scheduleId: true,
  predictedPassengers: true,
  schedule: {
    select: predictionScheduleSelect,
  },
} satisfies Prisma.PredictionSelect;

const predictionVoyageSelect = {
  date: true,
  voyageNumber: true,
  vessel: {
    select: {
      name: true,
      capacity: true,
    },
  },
} satisfies Prisma.VoyageSelect;

export type PredictionScheduleRow = Prisma.ScheduleGetPayload<{
  select: typeof predictionScheduleSelect;
}>;
export type PredictionHistoryRow = Prisma.TripGetPayload<{
  select: typeof predictionHistorySelect;
}>;
export type StoredPredictionRow = Prisma.PredictionGetPayload<{
  select: typeof storedPredictionSelect;
}>;
export type PredictionVoyageRow = Prisma.VoyageGetPayload<{
  select: typeof predictionVoyageSelect;
}>;

export async function listPredictionSchedules(): Promise<PredictionScheduleRow[]> {
  return prisma.schedule.findMany({
    orderBy: [{ voyageNumber: 'asc' }, { departureTime: 'asc' }],
    select: predictionScheduleSelect,
  });
}

export async function listPredictionHistory(
  referenceDate: Date,
  days = PREDICTION_HISTORY_DAYS,
): Promise<PredictionHistoryRow[]> {
  return prisma.trip.findMany({
    where: {
      verificationStatus: 'terverifikasi',
      passengerCount: {
        not: null,
      },
      date: {
        gte: addDays(referenceDate, -(days - 1)),
        lte: referenceDate,
      },
    },
    orderBy: [{ date: 'asc' }, { scheduleId: 'asc' }],
    select: predictionHistorySelect,
  });
}

export async function listStoredPredictions(
  from: Date,
  to: Date,
  method: string,
): Promise<StoredPredictionRow[]> {
  return prisma.prediction.findMany({
    where: {
      method,
      targetDate: {
        gte: from,
        lte: to,
      },
    },
    orderBy: [{ targetDate: 'desc' }, { scheduleId: 'asc' }],
    select: storedPredictionSelect,
  });
}

export async function listPredictionVoyages(dates: Date[]): Promise<PredictionVoyageRow[]> {
  if (dates.length === 0) {
    return [];
  }

  return prisma.voyage.findMany({
    where: {
      date: {
        in: dates,
      },
    },
    select: predictionVoyageSelect,
  });
}

export interface PredictionUpsertRow {
  targetDate: Date;
  scheduleId: string;
  predictedPassengers: number;
  predictedFuelLiters: number | null;
  method: string;
  isDummy: boolean;
}

export async function savePredictions(rows: PredictionUpsertRow[]): Promise<void> {
  if (rows.length === 0) {
    return;
  }

  await prisma.$transaction(
    rows.map((row) =>
      prisma.prediction.upsert({
        where: {
          targetDate_scheduleId_method: {
            targetDate: row.targetDate,
            scheduleId: row.scheduleId,
            method: row.method,
          },
        },
        create: {
          targetDate: row.targetDate,
          scheduleId: row.scheduleId,
          predictedPassengers: row.predictedPassengers,
          predictedFuelLiters: row.predictedFuelLiters ?? 0,
          method: row.method,
          isDummy: row.isDummy,
        },
        update: {
          predictedPassengers: row.predictedPassengers,
          predictedFuelLiters: row.predictedFuelLiters ?? 0,
          isDummy: row.isDummy,
        },
      }),
    ),
  );
}
