import 'server-only';

import { Prisma } from '@prisma/client';

import { serviceFailure, serviceSuccess, type ServiceResult } from '@/lib/service-result';
import { prisma } from '@/server/db';
import { isTransactionConflictError, isUniqueConstraintError } from '@/server/prisma-errors';

import { canEditDriverReport, deriveCompleteness, hasVoyageOperationalData } from './rules';
import type { AssignVoyageInput, DriverTripReportInput } from './schemas';

interface VoyageSaved {
  voyageId: string;
  date: Date;
}

interface DriverReportSaved {
  tripId: string;
  voyageId: string;
  date: Date;
  verificationStatus: 'menunggu' | 'terverifikasi' | 'dikembalikan';
}

const MAX_TRANSACTION_ATTEMPTS = 3;

/**
 * Retries serializable transactions when PostgreSQL detects a transient
 * read/write dependency. Business failures are returned normally by the
 * callback and are never retried.
 */
async function runSerializableTransaction<T>(
  operation: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  for (let attempt = 0; attempt < MAX_TRANSACTION_ATTEMPTS; attempt += 1) {
    try {
      return await prisma.$transaction(operation, {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      });
    } catch (error) {
      const canRetry =
        attempt < MAX_TRANSACTION_ATTEMPTS - 1 &&
        (isTransactionConflictError(error) || isUniqueConstraintError(error));

      if (!canRetry) {
        throw error;
      }
    }
  }

  throw new Error('Transaction retry loop exhausted');
}

export async function assignVoyage(input: AssignVoyageInput): Promise<ServiceResult<VoyageSaved>> {
  try {
    return await runSerializableTransaction(async (tx) => {
      const voyage = await tx.voyage.findUnique({
        where: { id: input.voyageId },
        select: {
          id: true,
          date: true,
          trips: {
            select: {
              actualDeparture: true,
              actualArrival: true,
              issueNotes: true,
              driverFilledAt: true,
              passengerCount: true,
              crewFilledAt: true,
              verifiedAt: true,
              verificationStatus: true,
              _count: {
                select: {
                  expenses: true,
                  revenues: true,
                },
              },
            },
          },
        },
      });

      if (!voyage) {
        return serviceFailure('Pelayaran tidak ditemukan.');
      }

      if (hasVoyageOperationalData(voyage.trips)) {
        return serviceFailure(
          'Penugasan tidak dapat diubah karena trip sudah memiliki data operasional.',
        );
      }

      const vessel = await tx.vessel.findUnique({
        where: { id: input.vesselId },
        select: { id: true, status: true },
      });

      if (!vessel || vessel.status !== 'aktif') {
        return serviceFailure('Kapal tidak ditemukan atau sedang dalam perawatan.', 'vesselId');
      }

      const driver = await tx.user.findUnique({
        where: { id: input.driverId },
        select: { id: true, role: true, active: true },
      });

      if (!driver || driver.role !== 'sopir' || !driver.active) {
        return serviceFailure('Sopir tidak ditemukan atau tidak aktif.', 'driverId');
      }

      const crew = await tx.user.findMany({
        where: {
          id: { in: input.crewIds },
          role: 'abk',
          active: true,
        },
        select: { id: true },
      });

      if (crew.length !== input.crewIds.length) {
        return serviceFailure(
          'Salah satu ABK tidak ditemukan atau tidak aktif. Pilih ABK aktif.',
          'crewIds',
        );
      }

      await tx.voyage.update({
        where: { id: voyage.id },
        data: {
          vesselId: vessel.id,
          driverId: driver.id,
        },
      });

      await tx.voyageCrew.deleteMany({
        where: { voyageId: voyage.id },
      });

      await tx.voyageCrew.createMany({
        data: input.crewIds.map((userId) => ({
          voyageId: voyage.id,
          userId,
          isRecorder: userId === input.recorderId,
        })),
      });

      return serviceSuccess({
        voyageId: voyage.id,
        date: voyage.date,
      });
    });
  } catch (error) {
    if (isUniqueConstraintError(error) || isTransactionConflictError(error)) {
      return serviceFailure('Data pelayaran sedang diubah. Silakan coba lagi.');
    }

    throw error;
  }
}

export async function saveDriverTripReport(
  actorId: string,
  input: DriverTripReportInput,
): Promise<ServiceResult<DriverReportSaved>> {
  try {
    return await runSerializableTransaction(async (tx) => {
      const trip = await tx.trip.findFirst({
        where: {
          id: input.tripId,
          voyage: { driverId: actorId },
        },
        select: {
          id: true,
          voyageId: true,
          crewFilledAt: true,
          verificationStatus: true,
          voyage: {
            select: {
              date: true,
            },
          },
        },
      });

      if (!trip) {
        return serviceFailure('Trip tidak ditemukan atau bukan tugas Anda.');
      }

      if (!canEditDriverReport(trip.verificationStatus)) {
        return serviceFailure('Laporan trip sudah terverifikasi dan tidak dapat diubah lagi.');
      }

      if (input.actualArrival.getTime() <= input.actualDeparture.getTime()) {
        return serviceFailure('Waktu tiba harus setelah waktu berangkat.', 'actualArrival');
      }

      const wasReturned = trip.verificationStatus === 'dikembalikan';
      const verificationStatus = wasReturned ? 'menunggu' : trip.verificationStatus;

      await tx.trip.update({
        where: { id: trip.id },
        data: {
          actualDeparture: input.actualDeparture,
          actualArrival: input.actualArrival,
          issueNotes: input.issueNotes,
          driverFilledById: actorId,
          driverFilledAt: new Date(),
          completenessStatus: deriveCompleteness({
            driverFilled: true,
            crewFilled: trip.crewFilledAt !== null,
          }),
          ...(wasReturned
            ? {
                verificationStatus,
                verificationNotes: null,
                verifiedById: null,
                verifiedAt: null,
              }
            : {}),
        },
      });

      return serviceSuccess({
        tripId: trip.id,
        voyageId: trip.voyageId,
        date: trip.voyage.date,
        verificationStatus,
      });
    });
  } catch (error) {
    if (isTransactionConflictError(error)) {
      return serviceFailure('Data trip sedang diubah. Silakan coba lagi.');
    }

    throw error;
  }
}
