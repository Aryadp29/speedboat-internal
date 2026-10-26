'use client';

import { useActionState } from 'react';

import type { VesselStatus } from '@prisma/client';
import { LoaderCircle } from 'lucide-react';
import Link from 'next/link';

import { FieldError, FormError } from '@/components/shared/form-feedback';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { INITIAL_FORM_STATE, type FormState } from '@/lib/form-state';

export interface VesselFormValues {
  id?: string;
  name: string;
  capacity: string;
  status: VesselStatus;
  documentExpiryDate: string;
}

type VesselFormAction = (state: FormState, formData: FormData) => Promise<FormState>;

interface VesselFormProps {
  mode: 'create' | 'edit';
  action: VesselFormAction;
  initialValues: VesselFormValues;
}

export function VesselForm({ mode, action, initialValues }: VesselFormProps) {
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
          <Label htmlFor="name">Nama kapal</Label>
          <Input
            id="name"
            name="name"
            defaultValue={initialValues.name}
            disabled={isPending}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? 'name-error' : undefined}
            className="h-10"
          />
          <FieldError id="name-error" message={errors.name?.[0]} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="capacity">Kapasitas penumpang</Label>
          <Input
            id="capacity"
            name="capacity"
            type="number"
            inputMode="numeric"
            min={1}
            max={500}
            defaultValue={initialValues.capacity}
            disabled={isPending}
            aria-invalid={errors.capacity ? true : undefined}
            aria-describedby={errors.capacity ? 'capacity-error' : undefined}
            className="h-10"
          />
          <FieldError id="capacity-error" message={errors.capacity?.[0]} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <NativeSelect
            id="status"
            name="status"
            defaultValue={initialValues.status}
            disabled={isPending}
            className="h-10"
          >
            <option value="aktif">Aktif</option>
            <option value="perawatan">Perawatan</option>
          </NativeSelect>
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="documentExpiryDate">Tanggal berlaku dokumen</Label>
          <Input
            id="documentExpiryDate"
            name="documentExpiryDate"
            type="date"
            defaultValue={initialValues.documentExpiryDate}
            disabled={isPending}
            aria-invalid={errors.documentExpiryDate ? true : undefined}
            aria-describedby={
              errors.documentExpiryDate ? 'document-expiry-error' : 'document-expiry-help'
            }
            className="h-10"
          />
          <FieldError id="document-expiry-error" message={errors.documentExpiryDate?.[0]} />
          {!errors.documentExpiryDate ? (
            <p id="document-expiry-help" className="text-xs text-muted-foreground">
              Tanggal kedaluwarsa dokumen kapal. Sistem menandai dokumen yang sudah lewat.
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t pt-5 sm:flex-row sm:justify-end">
        <Button asChild variant="outline" className="h-10">
          <Link href="/owner/vessels">Batal</Link>
        </Button>
        <Button type="submit" disabled={isPending} className="h-10">
          {isPending ? (
            <>
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              Menyimpan...
            </>
          ) : mode === 'create' ? (
            'Simpan kapal'
          ) : (
            'Simpan perubahan'
          )}
        </Button>
      </div>
    </form>
  );
}
