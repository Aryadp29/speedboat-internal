'use client';

import { useActionState, useState } from 'react';

import type { VerificationStatus } from '@prisma/client';
import { Ban, Info, LoaderCircle, LockKeyhole } from 'lucide-react';

import { FieldError, FormError } from '@/components/shared/form-feedback';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { INITIAL_FORM_STATE, type FormState } from '@/lib/form-state';

type CancellationAction = (state: FormState, formData: FormData) => Promise<FormState>;

interface TripCancellationPanelProps {
  tripId: string;
  verificationStatus: VerificationStatus;
  canCancel: boolean;
  cancellationReason: string | null;
  cancelledByName: string | null;
  cancelledAtLabel: string | null;
  cancelAction: CancellationAction;
}

export function TripCancellationPanel({
  tripId,
  verificationStatus,
  canCancel,
  cancellationReason,
  cancelledByName,
  cancelledAtLabel,
  cancelAction,
}: TripCancellationPanelProps) {
  const [cancelState, cancelFormAction, cancelPending] = useActionState<FormState, FormData>(
    cancelAction,
    INITIAL_FORM_STATE,
  );
  const [showCancelForm, setShowCancelForm] = useState(false);
  const cancelErrors = cancelState.fieldErrors ?? {};
  const canceller = cancelledByName ?? 'Owner';
  const cancellerLine = cancelledAtLabel ? `${canceller} · ${cancelledAtLabel}` : canceller;

  if (verificationStatus === 'dibatalkan') {
    return (
      <div className="flex gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-muted-foreground">
        <Ban className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
        <div>
          <p className="font-medium text-foreground">Trip dibatalkan</p>
          <p className="mt-0.5 whitespace-pre-wrap">
            {cancellationReason ?? 'Trip ini tidak beroperasi.'}
          </p>
          <p className="mt-1 text-xs">Dibatalkan oleh {cancellerLine}.</p>
        </div>
      </div>
    );
  }

  if (!canCancel) {
    return (
      <div className="flex gap-2 rounded-lg border border-dashed px-3 py-2.5 text-sm text-muted-foreground">
        <LockKeyhole className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span>
          Trip sudah terverifikasi. Buka kembali trip untuk perbaikan sebelum membatalkannya.
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2 rounded-lg border border-warning/25 bg-warning/10 px-3 py-2.5 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
        <span>
          Pembatalan dipakai bila trip tidak jadi beroperasi. Data yang sudah tercatat tetap
          tersimpan dan tidak dapat diubah lagi.
        </span>
      </div>

      {showCancelForm ? (
        <form action={cancelFormAction} noValidate className="space-y-3">
          <input type="hidden" name="tripId" value={tripId} />
          <FormError message={cancelState.message} />
          <div className="space-y-2">
            <Label htmlFor={`cancel-reason-${tripId}`}>Alasan pembatalan</Label>
            <Textarea
              id={`cancel-reason-${tripId}`}
              name="reason"
              disabled={cancelPending}
              maxLength={1000}
              placeholder="Contoh: cuaca buruk, trip tidak diberangkatkan."
              aria-invalid={cancelErrors.reason ? true : undefined}
              aria-describedby={cancelErrors.reason ? `cancel-reason-error-${tripId}` : undefined}
              className="min-h-24"
            />
            <FieldError id={`cancel-reason-error-${tripId}`} message={cancelErrors.reason?.[0]} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" variant="destructive" disabled={cancelPending}>
              {cancelPending ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                  Membatalkan...
                </>
              ) : (
                'Ya, batalkan trip'
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={cancelPending}
              onClick={() => setShowCancelForm(false)}
            >
              Batal
            </Button>
          </div>
        </form>
      ) : (
        <div className="space-y-2">
          <Button
            type="button"
            variant="outline"
            className="text-destructive"
            onClick={() => setShowCancelForm(true)}
          >
            <Ban aria-hidden="true" />
            Batalkan trip
          </Button>
          <p className="text-xs text-muted-foreground">
            Tindakan ini final dan tercatat pada audit log.
          </p>
        </div>
      )}
    </div>
  );
}
