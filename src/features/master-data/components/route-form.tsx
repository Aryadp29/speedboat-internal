'use client';

import { useActionState } from 'react';

import { LoaderCircle } from 'lucide-react';
import Link from 'next/link';

import { FieldError, FormError } from '@/components/shared/form-feedback';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { INITIAL_FORM_STATE, type FormState } from '@/lib/form-state';

export interface RouteFormValues {
  id?: string;
  origin: string;
  destination: string;
  fare: string;
}

type RouteFormAction = (state: FormState, formData: FormData) => Promise<FormState>;

interface RouteFormProps {
  mode: 'create' | 'edit';
  action: RouteFormAction;
  initialValues: RouteFormValues;
}

export function RouteForm({ mode, action, initialValues }: RouteFormProps) {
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
        <div className="space-y-2">
          <Label htmlFor="origin">Asal</Label>
          <Input
            id="origin"
            name="origin"
            defaultValue={initialValues.origin}
            disabled={isPending}
            aria-invalid={errors.origin ? true : undefined}
            aria-describedby={errors.origin ? 'origin-error' : undefined}
            className="h-10"
          />
          <FieldError id="origin-error" message={errors.origin?.[0]} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="destination">Tujuan</Label>
          <Input
            id="destination"
            name="destination"
            defaultValue={initialValues.destination}
            disabled={isPending}
            aria-invalid={errors.destination ? true : undefined}
            aria-describedby={errors.destination ? 'destination-error' : undefined}
            className="h-10"
          />
          <FieldError id="destination-error" message={errors.destination?.[0]} />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="fare">Tarif per penumpang</Label>
          <Input
            id="fare"
            name="fare"
            type="number"
            inputMode="numeric"
            min={1}
            max={100_000_000}
            step={1000}
            placeholder="100000"
            defaultValue={initialValues.fare}
            disabled={isPending}
            aria-invalid={errors.fare ? true : undefined}
            aria-describedby={errors.fare ? 'fare-error' : 'fare-help'}
            className="h-10"
          />
          <FieldError id="fare-error" message={errors.fare?.[0]} />
          {!errors.fare ? (
            <p id="fare-help" className="text-xs text-muted-foreground">
              Masukkan angka tanpa titik, misalnya 100000. Tarif dipakai untuk menghitung
              pendapatan.
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t pt-5 sm:flex-row sm:justify-end">
        <Button asChild variant="outline" className="h-10">
          <Link href="/owner/routes">Batal</Link>
        </Button>
        <Button type="submit" disabled={isPending} className="h-10">
          {isPending ? (
            <>
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              Menyimpan...
            </>
          ) : mode === 'create' ? (
            'Simpan rute'
          ) : (
            'Simpan perubahan'
          )}
        </Button>
      </div>
    </form>
  );
}
