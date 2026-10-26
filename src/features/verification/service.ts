import 'server-only';

import { serviceFailure, serviceSuccess, type ServiceResult } from '@/lib/service-result';
import { isTransactionConflictError } from '@/server/prisma-errors';
import { runSerializableTransaction } from '@/server/serializable-transaction';

import { canReturnTrip, canVerifyTrip } from './rules';
import type { ReturnTripInput, VerifyTripInput } from './schemas';

interface TripReviewSaved {
  tripId: string;
  voyageId: string;
}

const reviewSelect = {
  id: true,
  voyageId: true,
  verificationStatus: true,
  driverFilledAt: true,
  crewFilledAt: true,
} as const;

export async function verifyTrip(
  ownerId: string,
  input: VerifyTripInput,
): Promise<ServiceResult<TripReviewSaved>> {
  try {
    return await runSerializableTransaction(async (tx) => {
      const trip = await tx.trip.findUnique({
        where: { id: input.tripId },
        select: reviewSelect,
      });

      if (!trip) {
        return serviceFailure('Trip tidak ditemukan.');
      }

      if (trip.verificationStatus === 'terverifikasi') {
        return serviceFailure('Trip sudah terverifikasi.');
      }

      if (!canVerifyTrip(trip)) {
        if (trip.verificationStatus === 'dikembalikan') {
          return serviceFailure(
            'Trip masih menunggu perbaikan Sopir atau ABK sebelum dapat diverifikasi.',
          );
        }

        return serviceFailure(
          'Laporan trip belum lengkap. Sopir dan ABK harus mengisi laporannya terlebih dahulu.',
        );
      }

      await tx.trip.update({
        where: { id: trip.id },
        data: {
          verificationStatus: 'terverifikasi',
          verifiedById: ownerId,
          verifiedAt: new Date(),
          verificationNotes: null,
        },
      });

      return serviceSuccess({
        tripId: trip.id,
        voyageId: trip.voyageId,
      });
    });
  } catch (error) {
    if (isTransactionConflictError(error)) {
      return serviceFailure('Data trip sedang diubah. Silakan coba lagi.');
    }

    throw error;
  }
}

export async function returnTrip(
  ownerId: string,
  input: ReturnTripInput,
): Promise<ServiceResult<TripReviewSaved>> {
  try {
    return await runSerializableTransaction(async (tx) => {
      const trip = await tx.trip.findUnique({
        where: { id: input.tripId },
        select: reviewSelect,
      });

      if (!trip) {
        return serviceFailure('Trip tidak ditemukan.');
      }

      if (trip.verificationStatus === 'dikembalikan') {
        return serviceFailure('Trip sudah dikembalikan dan menunggu perbaikan Sopir atau ABK.');
      }

      if (!canReturnTrip(trip)) {
        return serviceFailure(
          'Laporan trip belum lengkap. Lengkapi laporan Sopir dan ABK sebelum dikembalikan.',
        );
      }

      await tx.trip.update({
        where: { id: trip.id },
        data: {
          verificationStatus: 'dikembalikan',
          verifiedById: ownerId,
          verifiedAt: new Date(),
          verificationNotes: input.notes,
        },
      });

      return serviceSuccess({
        tripId: trip.id,
        voyageId: trip.voyageId,
      });
    });
  } catch (error) {
    if (isTransactionConflictError(error)) {
      return serviceFailure('Data trip sedang diubah. Silakan coba lagi.');
    }

    throw error;
  }
}
