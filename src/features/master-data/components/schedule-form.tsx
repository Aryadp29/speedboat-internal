'use client';

import { useActionState } from 'react';

import type { Direction } from '@prisma/client';
import { LoaderCircle } from 'lucide-react';
import Link from 'next/link';

import { FieldError, FormError } from '@/components/shared/form-feedback';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { formatRouteLabel } from '@/features/master-data/labels';
import { INITIAL_FORM_STATE, type FormState } from '@/lib/form-state';

export interface ScheduleRouteOption {
  id: string;
  origin: string;
  destination: string;
}

export interface ScheduleFormValues {
  id?: string;
  routeId: string;
  departureTime: string;
  voyageNumber: string;
  direction: Direction;
}

type ScheduleFormAction = (state: FormState, formData: FormData) => Promise<FormState>;

interface ScheduleFormProps {
  mode: 'create' | 'edit';
  action: ScheduleFormAction;
  routes: ScheduleRouteOption[];
  initialValues: ScheduleFormValues;
}

export function ScheduleForm({ mode, action, routes, initialValues }: ScheduleFormProps) {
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
          <Label htmlFor="routeId">Rute</Label>
          <NativeSelect
            id="routeId"
            name="routeId"
            defaultValue={initialValues.routeId}
            disabled={isPending}
            aria-invalid={errors.routeId ? true : undefined}
            aria-describedby={errors.routeId ? 'route-error' : undefined}
            className="h-10"
          >
            <option value="">Pilih rute</option>
            {routes.map((route) => (
              <option key={route.id} value={route.id}>
                {formatRouteLabel(route)}
              </option>
            ))}
          </NativeSelect>
          <FieldError id="route-error" message={errors.routeId?.[0]} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="voyageNumber">Nomor voyage</Label>
          <Input
            id="voyageNumber"
            name="voyageNumber"
            type="number"
            inputMode="numeric"
            min={1}
            max={20}
            defaultValue={initialValues.voyageNumber}
            disabled={isPending}
            aria-invalid={errors.voyageNumber ? true : undefined}
            aria-describedby={errors.voyageNumber ? 'voyage-number-error' : undefined}
            className="h-10"
          />
          <FieldError id="voyage-number-error" message={errors.voyageNumber?.[0]} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="departureTime">Jam berangkat (WIB)</Label>
          <Input
            id="departureTime"
            name="departureTime"
            type="time"
            defaultValue={initialValues.departureTime}
            disabled={isPending}
            aria-invalid={errors.departureTime ? true : undefined}
            aria-describedby={errors.departureTime ? 'departure-time-error' : 'departure-time-help'}
            className="h-10"
          />
          <FieldError id="departure-time-error" message={errors.departureTime?.[0]} />
          {!errors.departureTime ? (
            <p id="departure-time-help" className="text-xs text-muted-foreground">
              Gunakan format 24 jam, misalnya 06:00.
            </p>
          ) : null}
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="direction">Arah</Label>
          <NativeSelect
            id="direction"
            name="direction"
            defaultValue={initialValues.direction}
            disabled={isPending}
            className="h-10"
          >
            <option value="berangkat">Berangkat</option>
            <option value="pulang">Pulang</option>
          </NativeSelect>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t pt-5 sm:flex-row sm:justify-end">
        <Button asChild variant="outline" className="h-10">
          <Link href="/owner/schedules">Batal</Link>
        </Button>
        <Button type="submit" disabled={isPending} className="h-10">
          {isPending ? (
            <>
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              Menyimpan...
            </>
          ) : mode === 'create' ? (
            'Simpan jadwal'
          ) : (
            'Simpan perubahan'
          )}
        </Button>
      </div>
    </form>
  );
}
