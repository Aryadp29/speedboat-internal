import 'server-only';

import { Prisma } from '@prisma/client';

import { getWibDateOnly, parseDateOnly } from '@/lib/date';
import { serviceFailure, serviceSuccess, type ServiceResult } from '@/lib/service-result';
import { isTransactionConflictError } from '@/server/prisma-errors';
import { runSerializableTransaction } from '@/server/serializable-transaction';

import { isMaintenanceDateInFuture } from './rules';
import type { CreateMaintenanceInput, UpdateMaintenanceInput } from './schemas';

export interface MaintenanceSaved {
  id: string;
  voyageIds: string[];
}

type ReferenceCheck =
  | { success: true; sourceVoyageId: string | null }
  | { success: false; message: string; field: string };

async function validateReferences(
  tx: Prisma.TransactionClient,
  vesselId: string,
  sourceTripId: string | null,
): Promise<ReferenceCheck> {
  const vessel = await tx.vessel.findUnique({
    where: { id: vesselId },
    select: { id: true },
  });

  if (!vessel) {
    return {
      success: false,
      message: 'Kapal tidak ditemukan.',
      field: 'vesselId',
    };
  }

  if (!sourceTripId) {
    return { success: true, sourceVoyageId: null };
  }

  const sourceTrip = await tx.trip.findUnique({
    where: { id: sourceTripId },
    select: {
      voyageId: true,
      voyage: {
        select: { vesselId: true },
      },
    },
  });

  if (!sourceTrip) {
    return {
      success: false,
      message: 'Trip sumber tidak ditemukan.',
      field: 'sourceTripId',
    };
  }

  if (sourceTrip.voyage.vesselId !== vesselId) {
    return {
      success: false,
      message: 'Trip sumber harus berasal dari kapal yang dipilih.',
      field: 'sourceTripId',
    };
  }

  return { success: true, sourceVoyageId: sourceTrip.voyageId };
}

export async function createMaintenance(
  input: CreateMaintenanceInput,
): Promise<ServiceResult<MaintenanceSaved>> {
  const date = parseDateOnly(input.date);

  if (isMaintenanceDateInFuture(date, getWibDateOnly())) {
    return serviceFailure('Tanggal perawatan tidak boleh di masa depan.', 'date');
  }

  try {
    return await runSerializableTransaction(async (tx) => {
      const references = await validateReferences(tx, input.vesselId, input.sourceTripId);

      if (!references.success) {
        return serviceFailure(references.message, references.field);
      }

      const record = await tx.maintenanceRecord.create({
        data: {
          vesselId: input.vesselId,
          date,
          serviceType: input.serviceType,
          cost: input.cost,
          description: input.description,
          sourceTripId: input.sourceTripId,
        },
        select: { id: true },
      });

      return serviceSuccess({
        id: record.id,
        voyageIds: references.sourceVoyageId ? [references.sourceVoyageId] : [],
      });
    });
  } catch (error) {
    if (isTransactionConflictError(error)) {
      return serviceFailure('Data perawatan sedang diubah. Silakan coba lagi.');
    }

    throw error;
  }
}

export async function updateMaintenance(
  input: UpdateMaintenanceInput,
): Promise<ServiceResult<MaintenanceSaved>> {
  const date = parseDateOnly(input.date);

  if (isMaintenanceDateInFuture(date, getWibDateOnly())) {
    return serviceFailure('Tanggal perawatan tidak boleh di masa depan.', 'date');
  }

  try {
    return await runSerializableTransaction(async (tx) => {
      const existing = await tx.maintenanceRecord.findUnique({
        where: { id: input.id },
        select: {
          id: true,
          sourceTrip: {
            select: { voyageId: true },
          },
        },
      });

      if (!existing) {
        return serviceFailure('Catatan perawatan tidak ditemukan.');
      }

      const references = await validateReferences(tx, input.vesselId, input.sourceTripId);

      if (!references.success) {
        return serviceFailure(references.message, references.field);
      }

      await tx.maintenanceRecord.update({
        where: { id: existing.id },
        data: {
          vesselId: input.vesselId,
          date,
          serviceType: input.serviceType,
          cost: input.cost,
          description: input.description,
          sourceTripId: input.sourceTripId,
        },
      });

      const voyageIds = new Set<string>();

      if (existing.sourceTrip) {
        voyageIds.add(existing.sourceTrip.voyageId);
      }

      if (references.sourceVoyageId) {
        voyageIds.add(references.sourceVoyageId);
      }

      return serviceSuccess({
        id: existing.id,
        voyageIds: [...voyageIds],
      });
    });
  } catch (error) {
    if (isTransactionConflictError(error)) {
      return serviceFailure('Data perawatan sedang diubah. Silakan coba lagi.');
    }

    throw error;
  }
}
