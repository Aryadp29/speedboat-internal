'use client';

import { useActionState } from 'react';

import { LoaderCircle } from 'lucide-react';

import { FieldError, FormError } from '@/components/shared/form-feedback';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { INITIAL_FORM_STATE, type FormState } from '@/lib/form-state';

type DriverTripAction = (state: FormState, formData: FormData) => Promise<FormState>;

interface DriverTripFormProps {
  action: DriverTripAction;
  tripId: string;
  actualDeparture: string;
  actualArrival: string;
  issueNotes: string;
}

export function DriverTripForm({
  action,
  tripId,
  actualDeparture,
  actualArrival,
  issueNotes,
}: DriverTripFormProps) {
  const [state, formAction, isPending] = useActionState<FormState, FormData>(
    action,
    INITIAL_FORM_STATE,
  );
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} noValidate className="space-y-4">
      <input type="hidden" name="tripId" value={tripId} />

      <FormError message={state.message} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={`actual-departure-${tripId}`}>Jam berangkat aktual (WIB)</Label>
          <Input
            id={`actual-departure-${tripId}`}
            name="actualDeparture"
            type="datetime-local"
            step={60}
            defaultValue={actualDeparture}
            disabled={isPending}
            aria-invalid={errors.actualDeparture ? true : undefined}
            aria-describedby={
              errors.actualDeparture ? `actual-departure-error-${tripId}` : undefined
            }
            className="h-11"
          />
          <FieldError
            id={`actual-departure-error-${tripId}`}
            message={errors.actualDeparture?.[0]}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`actual-arrival-${tripId}`}>Jam tiba aktual (WIB)</Label>
          <Input
            id={`actual-arrival-${tripId}`}
            name="actualArrival"
            type="datetime-local"
            step={60}
            defaultValue={actualArrival}
            disabled={isPending}
            aria-invalid={errors.actualArrival ? true : undefined}
            aria-describedby={errors.actualArrival ? `actual-arrival-error-${tripId}` : undefined}
            className="h-11"
          />
          <FieldError id={`actual-arrival-error-${tripId}`} message={errors.actualArrival?.[0]} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor={`issue-notes-${tripId}`}>Kendala (opsional)</Label>
        <Textarea
          id={`issue-notes-${tripId}`}
          name="issueNotes"
          defaultValue={issueNotes}
          disabled={isPending}
          placeholder="Contoh: gelombang tinggi, mesin kanan bergetar, atau cuaca hujan."
          aria-invalid={errors.issueNotes ? true : undefined}
          aria-describedby={errors.issueNotes ? `issue-notes-error-${tripId}` : undefined}
          className="min-h-24"
        />
        <FieldError id={`issue-notes-error-${tripId}`} message={errors.issueNotes?.[0]} />
      </div>

      <Button type="submit" size="lg" disabled={isPending} className="h-11 w-full">
        {isPending ? (
          <>
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            Menyimpan...
          </>
        ) : (
          'Simpan laporan trip'
        )}
      </Button>
    </form>
  );
}
