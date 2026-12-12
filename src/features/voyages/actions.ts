'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { getFormStrings, getFormString } from '@/lib/form-data';
import type { FormState } from '@/lib/form-state';
import { recordAuditLog } from '@/server/audit';
import { requireRole } from '@/server/auth/guard';

import { assignVoyageSchema, driverTripReportSchema } from './schemas';
import { assignVoyage, saveDriverTripReport } from './service';

function serviceFailureState(message: string, field?: string): FormState {
  return field ? { fieldErrors: { [field]: [message] } } : { message };
}

export async function assignVoyageAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireRole('owner');
  const parsed = assignVoyageSchema.safeParse({
    voyageId: getFormString(formData, 'voyageId'),
    vesselId: getFormString(formData, 'vesselId'),
    driverId: getFormString(formData, 'driverId'),
    crewIds: getFormStrings(formData, 'crewIds'),
    recorderId: getFormString(formData, 'recorderId'),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  let saved: { voyageId: string; date: Date };

  try {
    const result = await assignVoyage(parsed.data);

    if (!result.success) {
      return serviceFailureState(result.message, result.field);
    }

    saved = result.value;
  } catch (error) {
    console.error('Failed to assign voyage', error);
    return { message: 'Penugasan gagal disimpan. Silakan coba lagi.' };
  }

  await recordAuditLog({
    userId: actor.id,
    action: 'voyage.assign',
    entity: 'voyage',
    entityId: saved.voyageId,
    metadata: {
      vesselId: parsed.data.vesselId,
      driverId: parsed.data.driverId,
      crewIds: parsed.data.crewIds,
      recorderId: parsed.data.recorderId,
    },
  });

  revalidatePath('/owner/voyages');
  revalidatePath(`/owner/voyages/${saved.voyageId}`);
  revalidatePath('/sopir');
  revalidatePath('/abk');
  redirect(`/owner/voyages/${saved.voyageId}?saved=assigned`);
}

export async function saveDriverTripReportAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireRole('sopir');
  const parsed = driverTripReportSchema.safeParse({
    tripId: getFormString(formData, 'tripId'),
    actualDeparture: getFormString(formData, 'actualDeparture'),
    actualArrival: getFormString(formData, 'actualArrival'),
    issueNotes: getFormString(formData, 'issueNotes'),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  let saved: { tripId: string; voyageId: string; date: Date };

  try {
    const result = await saveDriverTripReport(actor.id, parsed.data);

    if (!result.success) {
      return serviceFailureState(result.message, result.field);
    }

    saved = result.value;
  } catch (error) {
    console.error('Failed to save driver trip report', error);
    return { message: 'Laporan trip gagal disimpan. Silakan coba lagi.' };
  }

  await recordAuditLog({
    userId: actor.id,
    action: 'trip.driver_report',
    entity: 'trip',
    entityId: saved.tripId,
    metadata: {
      actualDeparture: parsed.data.actualDeparture,
      actualArrival: parsed.data.actualArrival,
      issueNotes: parsed.data.issueNotes,
    },
  });

  revalidatePath('/sopir');
  revalidatePath(`/sopir/voyages/${saved.voyageId}`);
  revalidatePath('/owner/voyages');
  revalidatePath('/owner/verifications');
  revalidatePath(`/owner/voyages/${saved.voyageId}`);
  revalidatePath('/abk');
  revalidatePath(`/abk/voyages/${saved.voyageId}`);
  redirect(`/sopir/voyages/${saved.voyageId}?saved=reported`);
}
