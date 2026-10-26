'use client';

import { useActionState } from 'react';

import { LoaderCircle } from 'lucide-react';

import { FieldError, FormError } from '@/components/shared/form-feedback';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { INITIAL_FORM_STATE, type FormState } from '@/lib/form-state';

type OtherExpenseAction = (state: FormState, formData: FormData) => Promise<FormState>;

interface OtherExpenseFormProps {
  action: OtherExpenseAction;
  tripId: string;
  maxUploadMb: number;
}

export function OtherExpenseForm({ action, tripId, maxUploadMb }: OtherExpenseFormProps) {
  const [state, formAction, isPending] = useActionState<FormState, FormData>(
    action,
    INITIAL_FORM_STATE,
  );
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} noValidate className="space-y-4">
      <input type="hidden" name="tripId" value={tripId} />

      <FormError message={state.message} />

      <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
        <div className="space-y-2">
          <Label htmlFor={`other-description-${tripId}`}>Keterangan</Label>
          <Input
            id={`other-description-${tripId}`}
            name="description"
            placeholder="Contoh: biaya pelabuhan"
            disabled={isPending}
            aria-invalid={errors.description ? true : undefined}
            aria-describedby={errors.description ? `other-description-error-${tripId}` : undefined}
            className="h-11"
          />
          <FieldError id={`other-description-error-${tripId}`} message={errors.description?.[0]} />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`other-amount-${tripId}`}>Nominal (Rp)</Label>
          <Input
            id={`other-amount-${tripId}`}
            name="amount"
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            disabled={isPending}
            aria-invalid={errors.amount ? true : undefined}
            aria-describedby={errors.amount ? `other-amount-error-${tripId}` : undefined}
            className="h-11"
          />
          <FieldError id={`other-amount-error-${tripId}`} message={errors.amount?.[0]} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor={`other-receipt-${tripId}`}>Foto nota</Label>
        <Input
          id={`other-receipt-${tripId}`}
          name="receipt"
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          disabled={isPending}
          aria-invalid={errors.receipt ? true : undefined}
          aria-describedby={`other-receipt-help-${tripId}`}
          className="h-auto py-2"
        />
        <p
          id={`other-receipt-help-${tripId}`}
          className="text-xs leading-relaxed text-muted-foreground"
        >
          JPG, PNG, WebP, atau PDF, maksimal {maxUploadMb} MB. Foto nota wajib diunggah.
        </p>
        <FieldError id={`other-receipt-error-${tripId}`} message={errors.receipt?.[0]} />
      </div>

      <Button
        type="submit"
        variant="outline"
        size="lg"
        disabled={isPending}
        className="h-11 w-full sm:w-auto"
      >
        {isPending ? (
          <>
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            Menyimpan...
          </>
        ) : (
          'Tambah pengeluaran'
        )}
      </Button>
    </form>
  );
}
