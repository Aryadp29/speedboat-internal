'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { getFormString } from '@/lib/form-data';
import type { FormState } from '@/lib/form-state';
import { requireRole } from '@/server/auth/guard';
import { recordAuditLog } from '@/server/audit';

import {
  createRouteSchema,
  createScheduleSchema,
  createVesselSchema,
  updateRouteSchema,
  updateScheduleSchema,
  updateVesselSchema,
} from './schemas';
import {
  createRoute,
  createSchedule,
  createVessel,
  updateRoute,
  updateSchedule,
  updateVessel,
} from './service';

function serviceFailureState(message: string, field?: string): FormState {
  return field ? { fieldErrors: { [field]: [message] } } : { message };
}

export async function createVesselAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireRole('owner');
  const parsed = createVesselSchema.safeParse({
    name: getFormString(formData, 'name'),
    capacity: getFormString(formData, 'capacity'),
    status: getFormString(formData, 'status'),
    documentExpiryDate: getFormString(formData, 'documentExpiryDate'),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    const result = await createVessel(parsed.data);

    if (!result.success) {
      return serviceFailureState(result.message, result.field);
    }

    await recordAuditLog({
      userId: actor.id,
      action: 'vessel.create',
      entity: 'vessel',
      entityId: result.value.id,
      metadata: {
        name: parsed.data.name,
        capacity: parsed.data.capacity,
        status: parsed.data.status,
      },
    });
  } catch (error) {
    console.error('Failed to create vessel', error);
    return { message: 'Kapal gagal disimpan. Silakan coba lagi.' };
  }

  revalidatePath('/owner/vessels');
  redirect('/owner/vessels?saved=created');
}

export async function updateVesselAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireRole('owner');
  const parsed = updateVesselSchema.safeParse({
    id: getFormString(formData, 'id'),
    name: getFormString(formData, 'name'),
    capacity: getFormString(formData, 'capacity'),
    status: getFormString(formData, 'status'),
    documentExpiryDate: getFormString(formData, 'documentExpiryDate'),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    const result = await updateVessel(parsed.data);

    if (!result.success) {
      return serviceFailureState(result.message, result.field);
    }

    await recordAuditLog({
      userId: actor.id,
      action: 'vessel.update',
      entity: 'vessel',
      entityId: result.value.id,
      metadata: {
        name: parsed.data.name,
        capacity: parsed.data.capacity,
        status: parsed.data.status,
      },
    });
  } catch (error) {
    console.error('Failed to update vessel', error);
    return { message: 'Perubahan kapal gagal disimpan. Silakan coba lagi.' };
  }

  revalidatePath('/owner/vessels');
  revalidatePath(`/owner/vessels/${parsed.data.id}`);
  redirect('/owner/vessels?saved=updated');
}

export async function createRouteAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireRole('owner');
  const parsed = createRouteSchema.safeParse({
    origin: getFormString(formData, 'origin'),
    destination: getFormString(formData, 'destination'),
    fare: getFormString(formData, 'fare'),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    const result = await createRoute(parsed.data);

    if (!result.success) {
      return serviceFailureState(result.message, result.field);
    }

    await recordAuditLog({
      userId: actor.id,
      action: 'route.create',
      entity: 'route',
      entityId: result.value.id,
      metadata: {
        origin: parsed.data.origin,
        destination: parsed.data.destination,
        fare: parsed.data.fare,
      },
    });
  } catch (error) {
    console.error('Failed to create route', error);
    return { message: 'Rute gagal disimpan. Silakan coba lagi.' };
  }

  revalidatePath('/owner/routes');
  revalidatePath('/owner/schedules');
  redirect('/owner/routes?saved=created');
}

export async function updateRouteAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireRole('owner');
  const parsed = updateRouteSchema.safeParse({
    id: getFormString(formData, 'id'),
    origin: getFormString(formData, 'origin'),
    destination: getFormString(formData, 'destination'),
    fare: getFormString(formData, 'fare'),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    const result = await updateRoute(parsed.data);

    if (!result.success) {
      return serviceFailureState(result.message, result.field);
    }

    await recordAuditLog({
      userId: actor.id,
      action: 'route.update',
      entity: 'route',
      entityId: result.value.id,
      metadata: {
        origin: parsed.data.origin,
        destination: parsed.data.destination,
        fare: parsed.data.fare,
      },
    });
  } catch (error) {
    console.error('Failed to update route', error);
    return { message: 'Perubahan rute gagal disimpan. Silakan coba lagi.' };
  }

  revalidatePath('/owner/routes');
  revalidatePath('/owner/schedules');
  revalidatePath(`/owner/routes/${parsed.data.id}`);
  redirect('/owner/routes?saved=updated');
}

export async function createScheduleAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireRole('owner');
  const parsed = createScheduleSchema.safeParse({
    routeId: getFormString(formData, 'routeId'),
    departureTime: getFormString(formData, 'departureTime'),
    voyageNumber: getFormString(formData, 'voyageNumber'),
    direction: getFormString(formData, 'direction'),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    const result = await createSchedule(parsed.data);

    if (!result.success) {
      return serviceFailureState(result.message, result.field);
    }

    await recordAuditLog({
      userId: actor.id,
      action: 'schedule.create',
      entity: 'schedule',
      entityId: result.value.id,
      metadata: {
        routeId: parsed.data.routeId,
        departureTime: parsed.data.departureTime,
        voyageNumber: parsed.data.voyageNumber,
        direction: parsed.data.direction,
      },
    });
  } catch (error) {
    console.error('Failed to create schedule', error);
    return { message: 'Jadwal gagal disimpan. Silakan coba lagi.' };
  }

  revalidatePath('/owner/schedules');
  redirect('/owner/schedules?saved=created');
}

export async function updateScheduleAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireRole('owner');
  const parsed = updateScheduleSchema.safeParse({
    id: getFormString(formData, 'id'),
    routeId: getFormString(formData, 'routeId'),
    departureTime: getFormString(formData, 'departureTime'),
    voyageNumber: getFormString(formData, 'voyageNumber'),
    direction: getFormString(formData, 'direction'),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    const result = await updateSchedule(parsed.data);

    if (!result.success) {
      return serviceFailureState(result.message, result.field);
    }

    await recordAuditLog({
      userId: actor.id,
      action: 'schedule.update',
      entity: 'schedule',
      entityId: result.value.id,
      metadata: {
        routeId: parsed.data.routeId,
        departureTime: parsed.data.departureTime,
        voyageNumber: parsed.data.voyageNumber,
        direction: parsed.data.direction,
      },
    });
  } catch (error) {
    console.error('Failed to update schedule', error);
    return { message: 'Perubahan jadwal gagal disimpan. Silakan coba lagi.' };
  }

  revalidatePath('/owner/schedules');
  revalidatePath(`/owner/schedules/${parsed.data.id}`);
  redirect('/owner/schedules?saved=updated');
}
