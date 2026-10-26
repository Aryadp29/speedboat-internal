'use client';

import { useActionState } from 'react';

import { LoaderCircle, ReceiptText } from 'lucide-react';

import { FieldError, FormError } from '@/components/shared/form-feedback';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { INITIAL_FORM_STATE, type FormState } from '@/lib/form-state';

type CrewReportAction = (state: FormState, formData: FormData) => Promise<FormState>;

interface CrewTripReportFormProps {
  action: CrewReportAction;
  tripId: string;
  passengerCount: number | null;
  fuelLiters: number | null;
  fuelAmount: number | null;
  receiptHref: string | null;
  maxUploadMb: number;
}

export function CrewTripReportForm({
  action,
  tripId,
  passengerCount,
  fuelLiters,
  fuelAmount,
  receiptHref,
  maxUploadMb,
}: CrewTripReportFormProps) {
  const [state, formAction, isPending] = useActionState<FormState, FormData>(
    action,
    INITIAL_FORM_STATE,
  );
  const errors = state.fieldErrors ?? {};
  const hasReceipt = receiptHref !== null;

  return (
    <form action={formAction} noValidate className="space-y-4">
      <input type="hidden" name="tripId" value={tripId} />

      <FormError message={state.message} />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor={`passenger-count-${tripId}`}>Jumlah penumpang</Label>
          <Input
            id={`passenger-count-${tripId}`}
            name="passengerCount"
            type="number"
            inputMode="numeric"
            min={0}
            max={999}
            step={1}
            defaultValue={passengerCount ?? ''}
            disabled={isPending}
            aria-invalid={errors.passengerCount ? true : undefined}
            aria-describedby={errors.passengerCount ? `passenger-count-error-${tripId}` : undefined}
            className="h-11"
          />
          <FieldError id={`passenger-count-error-${tripId}`} message={errors.passengerCount?.[0]} />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`fuel-liters-${tripId}`}>Volume BBM (liter)</Label>
          <Input
            id={`fuel-liters-${tripId}`}
            name="fuelLiters"
            type="number"
            inputMode="decimal"
            min={0.01}
            max={10_000}
            step={0.01}
            defaultValue={fuelLiters ?? ''}
            disabled={isPending}
            aria-invalid={errors.fuelLiters ? true : undefined}
            aria-describedby={errors.fuelLiters ? `fuel-liters-error-${tripId}` : undefined}
            className="h-11"
          />
          <FieldError id={`fuel-liters-error-${tripId}`} message={errors.fuelLiters?.[0]} />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`fuel-amount-${tripId}`}>Biaya BBM (Rp)</Label>
          <Input
            id={`fuel-amount-${tripId}`}
            name="fuelAmount"
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            defaultValue={fuelAmount ?? ''}
            disabled={isPending}
            aria-invalid={errors.fuelAmount ? true : undefined}
            aria-describedby={errors.fuelAmount ? `fuel-amount-error-${tripId}` : undefined}
            className="h-11"
          />
          <FieldError id={`fuel-amount-error-${tripId}`} message={errors.fuelAmount?.[0]} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor={`fuel-receipt-${tripId}`}>
          {hasReceipt ? 'Ganti foto nota BBM (opsional)' : 'Foto nota BBM'}
        </Label>
        <Input
          id={`fuel-receipt-${tripId}`}
          name="receipt"
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          disabled={isPending}
          aria-invalid={errors.receipt ? true : undefined}
          aria-describedby={`fuel-receipt-help-${tripId}`}
          className="h-auto py-2"
        />
        <p
          id={`fuel-receipt-help-${tripId}`}
          className="text-xs leading-relaxed text-muted-foreground"
        >
          JPG, PNG, WebP, atau PDF, maksimal {maxUploadMb} MB.{' '}
          {hasReceipt ? 'Kosongkan bila nota lama masih sesuai.' : 'Foto nota wajib diunggah.'}
        </p>
        <FieldError id={`fuel-receipt-error-${tripId}`} message={errors.receipt?.[0]} />
        {receiptHref ? (
          <a
            href={receiptHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
          >
            <ReceiptText className="size-3.5" aria-hidden="true" />
            Lihat nota BBM saat ini
          </a>
        ) : null}
      </div>

      <Button type="submit" size="lg" disabled={isPending} className="h-11 w-full sm:w-auto">
        {isPending ? (
          <>
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            Menyimpan...
          </>
        ) : (
          'Simpan laporan ABK'
        )}
      </Button>
    </form>
  );
}
