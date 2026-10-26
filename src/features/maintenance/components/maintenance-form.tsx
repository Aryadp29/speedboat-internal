'use client';

import { useActionState } from 'react';

import Link from 'next/link';
import { ExternalLink, LoaderCircle, Wrench } from 'lucide-react';

import { FieldError, FormError } from '@/components/shared/form-feedback';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { INITIAL_FORM_STATE, type FormState } from '@/lib/form-state';

import type { MaintenanceSourceTripInfo } from '../types';

export interface MaintenanceFormValues {
  id?: string;
  vesselId: string;
  date: string;
  serviceType: string;
  cost: string;
  description: string;
}

export interface MaintenanceVesselOption {
  id: string;
  name: string;
  status: 'aktif' | 'perawatan';
}

type MaintenanceFormAction = (state: FormState, formData: FormData) => Promise<FormState>;

interface MaintenanceFormProps {
  mode: 'create' | 'edit';
  action: MaintenanceFormAction;
  vessels: MaintenanceVesselOption[];
  initialValues: MaintenanceFormValues;
  sourceTrip: MaintenanceSourceTripInfo | null;
  today: string;
}

export function MaintenanceForm({
  mode,
  action,
  vessels,
  initialValues,
  sourceTrip,
  today,
}: MaintenanceFormProps) {
  const [state, formAction, isPending] = useActionState<FormState, FormData>(
    action,
    INITIAL_FORM_STATE,
  );
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} noValidate className="space-y-5">
      {initialValues.id ? <input type="hidden" name="id" value={initialValues.id} /> : null}
      {sourceTrip ? <input type="hidden" name="sourceTripId" value={sourceTrip.id} /> : null}

      <FormError message={state.message} />

      {sourceTrip ? (
        <div className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-3 text-sm">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="flex items-center gap-1.5 font-medium">
                <Wrench className="size-4 text-primary" aria-hidden="true" />
                Terkait trip
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{sourceTrip.label}</p>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href={sourceTrip.href}>
                Buka trip
                <ExternalLink aria-hidden="true" />
              </Link>
            </Button>
          </div>
          {sourceTrip.issueNotes ? (
            <p className="mt-2 text-xs leading-relaxed whitespace-pre-wrap text-muted-foreground">
              Kendala: {sourceTrip.issueNotes}
            </p>
          ) : null}
          <FieldError id="source-trip-error" message={errors.sourceTripId?.[0]} />
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="date">Tanggal perawatan</Label>
          <Input
            id="date"
            name="date"
            type="date"
            max={today}
            defaultValue={initialValues.date}
            disabled={isPending}
            aria-invalid={errors.date ? true : undefined}
            aria-describedby={errors.date ? 'date-error' : 'date-help'}
            className="h-10"
          />
          <FieldError id="date-error" message={errors.date?.[0]} />
          {!errors.date ? (
            <p id="date-help" className="text-xs text-muted-foreground">
              Catat tanggal saat perawatan dilakukan, bukan tanggal rencana servis.
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="vesselId">Kapal</Label>
          <NativeSelect
            id="vesselId"
            name="vesselId"
            defaultValue={initialValues.vesselId}
            disabled={isPending}
            aria-invalid={errors.vesselId ? true : undefined}
            aria-describedby={errors.vesselId ? 'vessel-error' : undefined}
            className="h-10"
          >
            <option value="" disabled>
              Pilih kapal
            </option>
            {vessels.map((vessel) => (
              <option key={vessel.id} value={vessel.id}>
                {vessel.name}
                {vessel.status === 'perawatan' ? ' (perawatan)' : ''}
              </option>
            ))}
          </NativeSelect>
          <FieldError id="vessel-error" message={errors.vesselId?.[0]} />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="serviceType">Jenis perawatan</Label>
          <Input
            id="serviceType"
            name="serviceType"
            placeholder="Contoh: servis mesin, ganti oli, perbaikan lambung"
            defaultValue={initialValues.serviceType}
            disabled={isPending}
            aria-invalid={errors.serviceType ? true : undefined}
            aria-describedby={errors.serviceType ? 'service-type-error' : undefined}
            className="h-10"
          />
          <FieldError id="service-type-error" message={errors.serviceType?.[0]} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="cost">Biaya (Rp)</Label>
          <Input
            id="cost"
            name="cost"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            defaultValue={initialValues.cost}
            disabled={isPending}
            aria-invalid={errors.cost ? true : undefined}
            aria-describedby={errors.cost ? 'cost-error' : undefined}
            className="h-10"
          />
          <FieldError id="cost-error" message={errors.cost?.[0]} />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="description">Keterangan (opsional)</Label>
          <Textarea
            id="description"
            name="description"
            maxLength={1000}
            defaultValue={initialValues.description}
            disabled={isPending}
            placeholder="Catatan singkat mengenai pekerjaan atau kondisi kapal."
            aria-invalid={errors.description ? true : undefined}
            aria-describedby={errors.description ? 'description-error' : 'description-help'}
            className="min-h-24"
          />
          <FieldError id="description-error" message={errors.description?.[0]} />
          {!errors.description ? (
            <p id="description-help" className="text-xs text-muted-foreground">
              Maksimal 1.000 karakter.
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t pt-5 sm:flex-row sm:justify-end">
        <Button asChild variant="outline" className="h-10">
          <Link href="/owner/maintenance">Batal</Link>
        </Button>
        <Button type="submit" disabled={isPending} className="h-10">
          {isPending ? (
            <>
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              Menyimpan...
            </>
          ) : mode === 'create' ? (
            'Simpan perawatan'
          ) : (
            'Simpan perubahan'
          )}
        </Button>
      </div>
    </form>
  );
}
