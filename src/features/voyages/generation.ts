import 'server-only';

import { Prisma } from '@prisma/client';

import { prisma } from '@/server/db';
import { isTransactionConflictError, isUniqueConstraintError } from '@/server/prisma-errors';

const MAX_ATTEMPTS = 3;

/**
 * Materialises daily voyages and trips from the current schedule.
 *
 * The system intentionally runs without a cron worker: the first authorized
 * page view for a date calls this idempotent function. Existing voyages keep
 * their assignments, and adding a schedule later adds the missing trip on the
 * next page view without duplicating records.
 */
export async function ensureVoyagesForDate(date: Date): Promise<void> {
  const schedules = await prisma.schedule.findMany({
    orderBy: [{ voyageNumber: 'asc' }, { departureTime: 'asc' }],
    select: {
      id: true,
      voyageNumber: true,
    },
  });

  if (schedules.length === 0) {
    return;
  }

  const scheduleIdsByVoyage = new Map<number, string[]>();

  for (const schedule of schedules) {
    const scheduleIds = scheduleIdsByVoyage.get(schedule.voyageNumber) ?? [];
    scheduleIds.push(schedule.id);
    scheduleIdsByVoyage.set(schedule.voyageNumber, scheduleIds);
  }

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    try {
      await prisma.$transaction(
        async (tx) => {
          for (const [voyageNumber, scheduleIds] of scheduleIdsByVoyage) {
            const voyage = await tx.voyage.upsert({
              where: {
                date_voyageNumber: {
                  date,
                  voyageNumber,
                },
              },
              create: {
                date,
                voyageNumber,
              },
              update: {},
              select: {
                id: true,
              },
            });

            await tx.trip.createMany({
              data: scheduleIds.map((scheduleId) => ({
                voyageId: voyage.id,
                scheduleId,
                date,
              })),
              skipDuplicates: true,
            });
          }
        },
        {
          isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        },
      );

      return;
    } catch (error) {
      const canRetry =
        attempt < MAX_ATTEMPTS - 1 &&
        (isUniqueConstraintError(error) || isTransactionConflictError(error));

      if (!canRetry) {
        throw error;
      }
    }
  }
}
