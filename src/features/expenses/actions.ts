'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { getFormString } from '@/lib/form-data';
import type { FormState } from '@/lib/form-state';
import { recordAuditLog } from '@/server/audit';
import { requireRole } from '@/server/auth/guard';

import { crewTripReportSchema, otherExpenseSchema, voidExpenseSchema } from './schemas';
import { addOtherExpense, saveCrewTripReport, voidOtherExpense } from './service';

function serviceFailureState(message: string, field?: string): FormState {
  return field ? { fieldErrors: { [field]: [message] } } : { message };
}

function getUploadedFile(formData: FormData, key: string): File | null {
  const value = formData.get(key);

  return value instanceof File && value.size > 0 ? value : null;
}

function revalidateTrip(voyageId: string): void {
  revalidatePath('/abk');
  revalidatePath(`/abk/voyages/${voyageId}`);
  revalidatePath('/owner/voyages');
  revalidatePath('/owner/verifications');
  revalidatePath(`/owner/voyages/${voyageId}`);
  revalidatePath('/sopir');
}

export async function saveCrewTripReportAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireRole('abk');
  const parsed = crewTripReportSchema.safeParse({
    tripId: getFormString(formData, 'tripId'),
    passengerCount: getFormString(formData, 'passengerCount'),
    fuelLiters: getFormString(formData, 'fuelLiters'),
    fuelAmount: getFormString(formData, 'fuelAmount'),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  let saved: { tripId: string; voyageId: string };

  try {
    const result = await saveCrewTripReport(
      actor.id,
      parsed.data,
      getUploadedFile(formData, 'receipt'),
    );

    if (!result.success) {
      return serviceFailureState(result.message, result.field);
    }

    saved = result.value;
  } catch (error) {
    console.error('Failed to save crew trip report', error);
    return { message: 'Laporan ABK gagal disimpan. Silakan coba lagi.' };
  }

  await recordAuditLog({
    userId: actor.id,
    action: 'trip.crew_report',
    entity: 'trip',
    entityId: saved.tripId,
    metadata: {
      passengerCount: parsed.data.passengerCount,
      fuelLiters: parsed.data.fuelLiters,
      fuelAmount: parsed.data.fuelAmount,
    },
  });

  revalidateTrip(saved.voyageId);
  redirect(`/abk/voyages/${saved.voyageId}?saved=crew_report`);
}

export async function addOtherExpenseAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireRole('abk');
  const parsed = otherExpenseSchema.safeParse({
    tripId: getFormString(formData, 'tripId'),
    description: getFormString(formData, 'description'),
    amount: getFormString(formData, 'amount'),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const receipt = getUploadedFile(formData, 'receipt');

  if (!receipt) {
    return serviceFailureState('Foto nota pengeluaran wajib diunggah.', 'receipt');
  }

  let saved: { tripId: string; voyageId: string; expenseId: string };

  try {
    const result = await addOtherExpense(actor.id, parsed.data, receipt);

    if (!result.success) {
      return serviceFailureState(result.message, result.field);
    }

    saved = result.value;
  } catch (error) {
    console.error('Failed to add other expense', error);
    return { message: 'Pengeluaran gagal disimpan. Silakan coba lagi.' };
  }

  await recordAuditLog({
    userId: actor.id,
    action: 'expense.create',
    entity: 'expense',
    entityId: saved.expenseId,
    metadata: {
      tripId: saved.tripId,
      description: parsed.data.description,
      amount: parsed.data.amount,
    },
  });

  revalidateTrip(saved.voyageId);
  redirect(`/abk/voyages/${saved.voyageId}?saved=expense_added`);
}

export async function voidOtherExpenseAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireRole('abk');
  const parsed = voidExpenseSchema.safeParse({
    tripId: getFormString(formData, 'tripId'),
    expenseId: getFormString(formData, 'expenseId'),
  });

  if (!parsed.success) {
    return { message: 'Pengeluaran tidak valid.' };
  }

  let saved: { tripId: string; voyageId: string; expenseId: string };

  try {
    const result = await voidOtherExpense(actor.id, parsed.data);

    if (!result.success) {
      return serviceFailureState(result.message, result.field);
    }

    saved = result.value;
  } catch (error) {
    console.error('Failed to void other expense', error);
    return { message: 'Pengeluaran gagal dibatalkan. Silakan coba lagi.' };
  }

  await recordAuditLog({
    userId: actor.id,
    action: 'expense.void',
    entity: 'expense',
    entityId: saved.expenseId,
    metadata: { tripId: saved.tripId },
  });

  revalidateTrip(saved.voyageId);
  redirect(`/abk/voyages/${saved.voyageId}?saved=expense_voided`);
}
