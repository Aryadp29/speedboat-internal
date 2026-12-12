import 'server-only';

import { serviceFailure, serviceSuccess, type ServiceResult } from '@/lib/service-result';
import { prisma } from '@/server/db';
import { isTransactionConflictError } from '@/server/prisma-errors';
import { runSerializableTransaction } from '@/server/serializable-transaction';

import { calculatePassengerRevenue } from '@/features/revenue/calculate';
import { deriveCompleteness } from '@/features/voyages/rules';

import { removeStoredReceipt, storeReceiptFile } from './receipts';
import { canEditCrewReport } from './rules';
import type { CrewTripReportInput, OtherExpenseInput, VoidExpenseInput } from './schemas';

interface CrewReportSaved {
  tripId: string;
  voyageId: string;
  verificationStatus: 'menunggu' | 'terverifikasi' | 'dikembalikan' | 'dibatalkan';
}

interface ExpenseSaved {
  tripId: string;
  voyageId: string;
  expenseId: string;
}

interface RecorderTripContext {
  id: string;
  voyageId: string;
  verificationStatus: 'menunggu' | 'terverifikasi' | 'dikembalikan' | 'dibatalkan';
  expenses: Array<{
    id: string;
    receiptPhotoPath: string | null;
  }>;
}

async function getRecorderTripContext(
  actorId: string,
  tripId: string,
): Promise<RecorderTripContext | null> {
  return prisma.trip.findFirst({
    where: {
      id: tripId,
      voyage: {
        crew: {
          some: {
            userId: actorId,
            isRecorder: true,
          },
        },
      },
    },
    select: {
      id: true,
      voyageId: true,
      verificationStatus: true,
      expenses: {
        where: {
          type: 'bbm',
          voidedAt: null,
        },
        orderBy: { createdAt: 'asc' },
        take: 1,
        select: {
          id: true,
          receiptPhotoPath: true,
        },
      },
    },
  });
}

interface ReturnedVerificationFields {
  verificationStatus?: 'menunggu';
  verificationNotes?: null;
  verifiedById?: null;
  verifiedAt?: null;
}

function resetReturnedVerification(
  status: 'menunggu' | 'terverifikasi' | 'dikembalikan' | 'dibatalkan',
): ReturnedVerificationFields {
  if (status !== 'dikembalikan') {
    return {};
  }

  return {
    verificationStatus: 'menunggu',
    verificationNotes: null,
    verifiedById: null,
    verifiedAt: null,
  };
}

export async function saveCrewTripReport(
  actorId: string,
  input: CrewTripReportInput,
  receiptFile: File | null,
): Promise<ServiceResult<CrewReportSaved>> {
  const context = await getRecorderTripContext(actorId, input.tripId);

  if (!context) {
    return serviceFailure('Trip tidak ditemukan atau Anda bukan pencatat pelayaran ini.');
  }

  if (!canEditCrewReport(context.verificationStatus)) {
    return serviceFailure('Laporan trip sudah terverifikasi dan tidak dapat diubah lagi.');
  }

  if (!receiptFile && !context.expenses[0]?.receiptPhotoPath) {
    return serviceFailure('Foto nota BBM wajib diunggah.', 'receipt');
  }

  let storedFilename: string | null = null;

  if (receiptFile) {
    const stored = await storeReceiptFile(receiptFile);

    if (!stored.success) {
      return stored;
    }

    storedFilename = stored.value.filename;
  }

  try {
    const result = await runSerializableTransaction(async (tx) => {
      const trip = await tx.trip.findFirst({
        where: {
          id: input.tripId,
          voyage: {
            crew: {
              some: {
                userId: actorId,
                isRecorder: true,
              },
            },
          },
        },
        select: {
          id: true,
          voyageId: true,
          driverFilledAt: true,
          verificationStatus: true,
          schedule: {
            select: {
              route: {
                select: {
                  fare: true,
                },
              },
            },
          },
          expenses: {
            where: {
              type: 'bbm',
              voidedAt: null,
            },
            orderBy: { createdAt: 'asc' },
            take: 1,
            select: {
              id: true,
              receiptPhotoPath: true,
            },
          },
        },
      });

      if (!trip) {
        return serviceFailure('Trip tidak ditemukan atau Anda bukan pencatat pelayaran ini.');
      }

      if (!canEditCrewReport(trip.verificationStatus)) {
        return serviceFailure('Laporan trip sudah terverifikasi dan tidak dapat diubah lagi.');
      }

      const existingFuel = trip.expenses[0];
      const receiptPhotoPath = storedFilename ?? existingFuel?.receiptPhotoPath ?? null;

      if (!receiptPhotoPath) {
        return serviceFailure('Foto nota BBM wajib diunggah.', 'receipt');
      }

      if (existingFuel) {
        await tx.expense.update({
          where: { id: existingFuel.id },
          data: {
            liters: input.fuelLiters.toFixed(2),
            amount: input.fuelAmount,
            description: 'Pembelian BBM',
            receiptPhotoPath,
          },
        });
      } else {
        await tx.expense.create({
          data: {
            tripId: trip.id,
            type: 'bbm',
            liters: input.fuelLiters.toFixed(2),
            amount: input.fuelAmount,
            description: 'Pembelian BBM',
            receiptPhotoPath,
            createdById: actorId,
          },
        });
      }

      const verificationFields = resetReturnedVerification(trip.verificationStatus);
      const verificationStatus = verificationFields.verificationStatus ?? trip.verificationStatus;

      await tx.trip.update({
        where: { id: trip.id },
        data: {
          passengerCount: input.passengerCount,
          crewFilledById: actorId,
          crewFilledAt: new Date(),
          completenessStatus: deriveCompleteness({
            driverFilled: trip.driverFilledAt !== null,
            crewFilled: true,
          }),
          ...verificationFields,
        },
      });

      const revenueAmount = calculatePassengerRevenue(
        input.passengerCount,
        trip.schedule.route.fare,
      );

      if (revenueAmount !== null) {
        const existingRevenue = await tx.revenue.findFirst({
          where: {
            tripId: trip.id,
            source: 'penumpang',
          },
          orderBy: { createdAt: 'asc' },
          select: { id: true },
        });

        if (existingRevenue) {
          await tx.revenue.update({
            where: { id: existingRevenue.id },
            data: { amount: revenueAmount },
          });
        } else {
          await tx.revenue.create({
            data: {
              tripId: trip.id,
              amount: revenueAmount,
              source: 'penumpang',
            },
          });
        }
      }

      return serviceSuccess({
        tripId: trip.id,
        voyageId: trip.voyageId,
        verificationStatus,
      });
    });

    if (!result.success && storedFilename) {
      await removeStoredReceipt(storedFilename);
    }

    return result;
  } catch (error) {
    if (storedFilename) {
      await removeStoredReceipt(storedFilename);
    }

    throw error;
  }
}

export async function addOtherExpense(
  actorId: string,
  input: OtherExpenseInput,
  receiptFile: File,
): Promise<ServiceResult<ExpenseSaved>> {
  const context = await getRecorderTripContext(actorId, input.tripId);

  if (!context) {
    return serviceFailure('Trip tidak ditemukan atau Anda bukan pencatat pelayaran ini.');
  }

  if (!canEditCrewReport(context.verificationStatus)) {
    return serviceFailure('Laporan trip sudah terverifikasi dan tidak dapat diubah lagi.');
  }

  const stored = await storeReceiptFile(receiptFile);

  if (!stored.success) {
    return stored;
  }

  try {
    const result = await runSerializableTransaction(async (tx) => {
      const trip = await tx.trip.findFirst({
        where: {
          id: input.tripId,
          voyage: {
            crew: {
              some: {
                userId: actorId,
                isRecorder: true,
              },
            },
          },
        },
        select: {
          id: true,
          voyageId: true,
          verificationStatus: true,
        },
      });

      if (!trip) {
        return serviceFailure('Trip tidak ditemukan atau Anda bukan pencatat pelayaran ini.');
      }

      if (!canEditCrewReport(trip.verificationStatus)) {
        return serviceFailure('Laporan trip sudah terverifikasi dan tidak dapat diubah lagi.');
      }

      const expense = await tx.expense.create({
        data: {
          tripId: trip.id,
          type: 'lainnya',
          amount: input.amount,
          description: input.description,
          receiptPhotoPath: stored.value.filename,
          createdById: actorId,
        },
        select: { id: true },
      });

      const verificationFields = resetReturnedVerification(trip.verificationStatus);

      if (Object.keys(verificationFields).length > 0) {
        await tx.trip.update({
          where: { id: trip.id },
          data: verificationFields,
        });
      }

      return serviceSuccess({
        tripId: trip.id,
        voyageId: trip.voyageId,
        expenseId: expense.id,
      });
    });

    if (!result.success) {
      await removeStoredReceipt(stored.value.filename);
    }

    return result;
  } catch (error) {
    await removeStoredReceipt(stored.value.filename);
    throw error;
  }
}

export async function voidOtherExpense(
  actorId: string,
  input: VoidExpenseInput,
): Promise<ServiceResult<ExpenseSaved>> {
  try {
    return await runSerializableTransaction(async (tx) => {
      const trip = await tx.trip.findFirst({
        where: {
          id: input.tripId,
          voyage: {
            crew: {
              some: {
                userId: actorId,
                isRecorder: true,
              },
            },
          },
        },
        select: {
          id: true,
          voyageId: true,
          verificationStatus: true,
          expenses: {
            where: {
              id: input.expenseId,
              type: 'lainnya',
              voidedAt: null,
            },
            take: 1,
            select: { id: true },
          },
        },
      });

      if (!trip) {
        return serviceFailure('Trip tidak ditemukan atau Anda bukan pencatat pelayaran ini.');
      }

      if (!canEditCrewReport(trip.verificationStatus)) {
        return serviceFailure('Laporan trip sudah terverifikasi dan tidak dapat diubah lagi.');
      }

      const expense = trip.expenses[0];

      if (!expense) {
        return serviceFailure('Pengeluaran tidak ditemukan atau sudah dibatalkan.');
      }

      await tx.expense.update({
        where: { id: expense.id },
        data: {
          voidedAt: new Date(),
          voidedById: actorId,
        },
      });

      const verificationFields = resetReturnedVerification(trip.verificationStatus);

      if (Object.keys(verificationFields).length > 0) {
        await tx.trip.update({
          where: { id: trip.id },
          data: verificationFields,
        });
      }

      return serviceSuccess({
        tripId: trip.id,
        voyageId: trip.voyageId,
        expenseId: expense.id,
      });
    });
  } catch (error) {
    if (isTransactionConflictError(error)) {
      return serviceFailure('Data trip sedang diubah. Silakan coba lagi.');
    }

    throw error;
  }
}
