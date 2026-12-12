'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { getFormBoolean, getFormString } from '@/lib/form-data';
import type { FormState } from '@/lib/form-state';
import { requireRole } from '@/server/auth/guard';
import { recordAuditLog } from '@/server/audit';

import { createUserSchema, updateUserSchema } from './schemas';
import { createUser, updateUser } from './service';

function serviceFailureState(message: string, field?: string): FormState {
  return field ? { fieldErrors: { [field]: [message] } } : { message };
}

export async function createUserAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireRole('owner');
  const parsed = createUserSchema.safeParse({
    name: getFormString(formData, 'name'),
    username: getFormString(formData, 'username'),
    role: getFormString(formData, 'role'),
    phone: getFormString(formData, 'phone'),
    password: getFormString(formData, 'password'),
    confirmPassword: getFormString(formData, 'confirmPassword'),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  let created: { id: string };

  try {
    const result = await createUser(parsed.data);

    if (!result.success) {
      return serviceFailureState(result.message, result.field);
    }

    created = result.value;
  } catch (error) {
    console.error('Failed to create user', error);
    return { message: 'Akun gagal disimpan. Silakan coba lagi.' };
  }

  await recordAuditLog({
    userId: actor.id,
    action: 'user.create',
    entity: 'user',
    entityId: created.id,
    metadata: {
      username: parsed.data.username,
      role: parsed.data.role,
    },
  });

  revalidatePath('/owner/users');
  redirect('/owner/users?saved=created');
}

export async function updateUserAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireRole('owner');
  const parsed = updateUserSchema.safeParse({
    id: getFormString(formData, 'id'),
    name: getFormString(formData, 'name'),
    username: getFormString(formData, 'username'),
    role: getFormString(formData, 'role'),
    phone: getFormString(formData, 'phone'),
    active: getFormBoolean(formData, 'active'),
    password: getFormString(formData, 'password'),
    confirmPassword: getFormString(formData, 'confirmPassword'),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    const result = await updateUser(actor.id, parsed.data);

    if (!result.success) {
      return serviceFailureState(result.message, result.field);
    }

    await recordAuditLog({
      userId: actor.id,
      action: 'user.update',
      entity: 'user',
      entityId: result.value.id,
      metadata: {
        username: parsed.data.username,
        role: parsed.data.role,
        active: parsed.data.active,
      },
    });
  } catch (error) {
    console.error('Failed to update user', error);
    return { message: 'Perubahan akun gagal disimpan. Silakan coba lagi.' };
  }

  revalidatePath('/owner/users');
  revalidatePath(`/owner/users/${parsed.data.id}`);
  redirect('/owner/users?saved=updated');
}
