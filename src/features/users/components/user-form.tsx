'use client';

import { useActionState } from 'react';

import type { Role } from '@prisma/client';
import { LoaderCircle, LockKeyhole } from 'lucide-react';
import Link from 'next/link';

import { FieldError, FormError } from '@/components/shared/form-feedback';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import type { FormState } from '@/lib/form-state';
import { INITIAL_FORM_STATE } from '@/lib/form-state';

const roleOptions: Array<{ value: Role; label: string }> = [
  { value: 'owner', label: 'Owner' },
  { value: 'sopir', label: 'Sopir' },
  { value: 'abk', label: 'ABK' },
];

export interface UserFormValues {
  id?: string;
  name: string;
  username: string;
  role: Role;
  phone: string;
  active: boolean;
}

type UserFormAction = (state: FormState, formData: FormData) => Promise<FormState>;

interface UserFormProps {
  mode: 'create' | 'edit';
  action: UserFormAction;
  initialValues: UserFormValues;
  lockRoleAndStatus?: boolean;
}

export function UserForm({
  mode,
  action,
  initialValues,
  lockRoleAndStatus = false,
}: UserFormProps) {
  const [state, formAction, isPending] = useActionState<FormState, FormData>(
    action,
    INITIAL_FORM_STATE,
  );
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} noValidate className="space-y-5">
      {initialValues.id ? <input type="hidden" name="id" value={initialValues.id} /> : null}

      <FormError message={state.message} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="name">Nama lengkap</Label>
          <Input
            id="name"
            name="name"
            defaultValue={initialValues.name}
            autoComplete="name"
            disabled={isPending}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? 'name-error' : undefined}
            className="h-10"
          />
          <FieldError id="name-error" message={errors.name?.[0]} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <Input
            id="username"
            name="username"
            defaultValue={initialValues.username}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            disabled={isPending}
            aria-invalid={errors.username ? true : undefined}
            aria-describedby={errors.username ? 'username-error' : 'username-help'}
            className="h-10"
          />
          <FieldError id="username-error" message={errors.username?.[0]} />
          {!errors.username ? (
            <p id="username-help" className="text-xs text-muted-foreground">
              Huruf kecil, angka, titik, garis bawah, atau tanda hubung.
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="role">Role</Label>
          {lockRoleAndStatus ? (
            <input type="hidden" name="role" value={initialValues.role} />
          ) : null}
          <NativeSelect
            id="role"
            name={lockRoleAndStatus ? undefined : 'role'}
            defaultValue={initialValues.role}
            disabled={isPending || lockRoleAndStatus}
            aria-describedby={lockRoleAndStatus ? 'role-locked' : undefined}
            className="h-10"
          >
            {roleOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </NativeSelect>
          {lockRoleAndStatus ? (
            <p id="role-locked" className="text-xs text-muted-foreground">
              Role akun ini dikunci untuk mencegah hilangnya akses owner.
            </p>
          ) : null}
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="phone">Nomor telepon (opsional)</Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            defaultValue={initialValues.phone}
            autoComplete="tel"
            disabled={isPending}
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={errors.phone ? 'phone-error' : undefined}
            className="h-10"
          />
          <FieldError id="phone-error" message={errors.phone?.[0]} />
        </div>
      </div>

      <div className="rounded-xl border bg-muted/30 p-4">
        <div className="flex items-start gap-2">
          <LockKeyhole
            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-medium">
              {mode === 'create' ? 'Password awal' : 'Ganti password'}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {mode === 'create'
                ? 'Berikan password awal kepada pengguna dan minta segera diganti.'
                : 'Biarkan kosong jika password tidak diubah.'}
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="password">
              {mode === 'create' ? 'Password' : 'Password baru (opsional)'}
            </Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              disabled={isPending}
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={errors.password ? 'password-error' : 'password-help'}
              className="h-10"
            />
            <FieldError id="password-error" message={errors.password?.[0]} />
            {!errors.password ? (
              <p id="password-help" className="text-xs text-muted-foreground">
                Minimal 8 karakter.
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">
              {mode === 'create' ? 'Konfirmasi password' : 'Konfirmasi password baru'}
            </Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              disabled={isPending}
              aria-invalid={errors.confirmPassword ? true : undefined}
              aria-describedby={errors.confirmPassword ? 'confirm-password-error' : undefined}
              className="h-10"
            />
            <FieldError id="confirm-password-error" message={errors.confirmPassword?.[0]} />
          </div>
        </div>
      </div>

      {mode === 'edit' ? (
        <div className="space-y-2 rounded-xl border p-4">
          <div className="flex items-start gap-3">
            <input
              id="active"
              name={lockRoleAndStatus ? undefined : 'active'}
              type="checkbox"
              defaultChecked={initialValues.active}
              disabled={isPending || lockRoleAndStatus}
              className="mt-0.5 size-4 rounded border-input accent-primary"
            />
            <div>
              <Label htmlFor="active">Akun aktif</Label>
              <p className="mt-1 text-xs text-muted-foreground">
                Akun nonaktif tidak dapat masuk, tetapi seluruh riwayat kerjanya tetap tersimpan.
              </p>
            </div>
          </div>
          {lockRoleAndStatus ? (
            <input type="hidden" name="active" value={initialValues.active ? 'true' : 'false'} />
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-col-reverse gap-2 border-t pt-5 sm:flex-row sm:justify-end">
        <Button asChild variant="outline" className="h-10">
          <Link href="/owner/users">Batal</Link>
        </Button>
        <Button type="submit" disabled={isPending} className="h-10">
          {isPending ? (
            <>
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              Menyimpan...
            </>
          ) : mode === 'create' ? (
            'Simpan akun'
          ) : (
            'Simpan perubahan'
          )}
        </Button>
      </div>
    </form>
  );
}
