'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { getFormString } from '@/lib/form-data';
import type { FormState } from '@/lib/form-state';
import { recordAuditLog } from '@/server/audit';
import { requireRole } from '@/server/auth/guard';

import { returnTripSchema, verifyTripSchema } from './schemas';
import { returnTrip, verifyTrip } from './service';

function serviceFailureState(message: string, field?: string): FormState {
  return field ? { fieldErrors: { [field]: [message] } } : { message };
}

function revalidateReview(voyageId: string): void {
  revalidatePath('/owner/verifications');
  revalidatePath('/owner/voyages');
  revalidatePath(`/owner/voyages/${voyageId}`);
  revalidatePath('/sopir');
  revalidatePath(`/sopir/voyages/${voyageId}`);
  revalidatePath('/abk');
  revalidatePath(`/abk/voyages/${voyageId}`);
}

export async function verifyTripAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireRole('owner');
  const parsed = verifyTripSchema.safeParse({
    tripId: getFormString(formData, 'tripId'),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  let saved: { tripId: string; voyageId: string };

  try {
    const result = await verifyTrip(actor.id, parsed.data);

    if (!result.success) {
      return serviceFailureState(result.message, result.field);
    }

    saved = result.value;
  } catch (error) {
    console.error('Failed to verify trip', error);
    return { message: 'Verifikasi gagal disimpan. Silakan coba lagi.' };
  }

  await recordAuditLog({
    userId: actor.id,
    action: 'trip.verify',
    entity: 'trip',
    entityId: saved.tripId,
  });

  revalidateReview(saved.voyageId);
  redirect(`/owner/voyages/${saved.voyageId}?saved=verified`);
}

export async function returnTripAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireRole('owner');
  const parsed = returnTripSchema.safeParse({
    tripId: getFormString(formData, 'tripId'),
    notes: getFormString(formData, 'notes'),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  let saved: { tripId: string; voyageId: string };

  try {
    const result = await returnTrip(actor.id, parsed.data);

    if (!result.success) {
      return serviceFailureState(result.message, result.field);
    }

    saved = result.value;
  } catch (error) {
    console.error('Failed to return trip', error);
    return { message: 'Pengembalian trip gagal disimpan. Silakan coba lagi.' };
  }

  await recordAuditLog({
    userId: actor.id,
    action: 'trip.return',
    entity: 'trip',
    entityId: saved.tripId,
  });

  revalidateReview(saved.voyageId);
  redirect(`/owner/voyages/${saved.voyageId}?saved=returned`);
}
