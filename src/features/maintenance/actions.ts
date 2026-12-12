'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { getFormString } from '@/lib/form-data';
import type { FormState } from '@/lib/form-state';
import { recordAuditLog } from '@/server/audit';
import { requireRole } from '@/server/auth/guard';

import { createMaintenanceSchema, updateMaintenanceSchema } from './schemas';
import { createMaintenance, updateMaintenance, type MaintenanceSaved } from './service';

function serviceFailureState(message: string, field?: string): FormState {
  return field ? { fieldErrors: { [field]: [message] } } : { message };
}

function revalidateMaintenance(recordId: string, voyageIds: string[]): void {
  revalidatePath('/owner/maintenance');
  revalidatePath(`/owner/maintenance/${recordId}`);
  revalidatePath('/owner/voyages');

  for (const voyageId of voyageIds) {
    revalidatePath(`/owner/voyages/${voyageId}`);
  }
}

function readMaintenanceForm(formData: FormData) {
  return {
    vesselId: getFormString(formData, 'vesselId'),
    date: getFormString(formData, 'date'),
    serviceType: getFormString(formData, 'serviceType'),
    cost: getFormString(formData, 'cost'),
    description: getFormString(formData, 'description'),
    sourceTripId: getFormString(formData, 'sourceTripId'),
  };
}

export async function createMaintenanceAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireRole('owner');
  const parsed = createMaintenanceSchema.safeParse(readMaintenanceForm(formData));

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  let saved: MaintenanceSaved;

  try {
    const result = await createMaintenance(parsed.data);

    if (!result.success) {
      return serviceFailureState(result.message, result.field);
    }

    saved = result.value;
  } catch (error) {
    console.error('Failed to create maintenance record', error);
    return { message: 'Catatan perawatan gagal disimpan. Silakan coba lagi.' };
  }

  await recordAuditLog({
    userId: actor.id,
    action: 'maintenance.create',
    entity: 'maintenance',
    entityId: saved.id,
    metadata: {
      vesselId: parsed.data.vesselId,
      date: parsed.data.date,
      serviceType: parsed.data.serviceType,
      cost: parsed.data.cost,
      sourceTripId: parsed.data.sourceTripId,
    },
  });

  revalidateMaintenance(saved.id, saved.voyageIds);
  redirect('/owner/maintenance?saved=maintenance_created');
}

export async function updateMaintenanceAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireRole('owner');
  const parsed = updateMaintenanceSchema.safeParse({
    id: getFormString(formData, 'id'),
    ...readMaintenanceForm(formData),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  let saved: MaintenanceSaved;

  try {
    const result = await updateMaintenance(parsed.data);

    if (!result.success) {
      return serviceFailureState(result.message, result.field);
    }

    saved = result.value;
  } catch (error) {
    console.error('Failed to update maintenance record', error);
    return { message: 'Perubahan catatan perawatan gagal disimpan. Silakan coba lagi.' };
  }

  await recordAuditLog({
    userId: actor.id,
    action: 'maintenance.update',
    entity: 'maintenance',
    entityId: saved.id,
    metadata: {
      vesselId: parsed.data.vesselId,
      date: parsed.data.date,
      serviceType: parsed.data.serviceType,
      cost: parsed.data.cost,
      sourceTripId: parsed.data.sourceTripId,
    },
  });

  revalidateMaintenance(saved.id, saved.voyageIds);
  redirect('/owner/maintenance?saved=maintenance_updated');
}
