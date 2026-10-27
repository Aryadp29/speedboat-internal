'use client';

import { useState } from 'react';
import { useActionState } from 'react';

import type { VerificationStatus } from '@prisma/client';
import { CheckCircle2, Info, LoaderCircle, LockKeyhole, RotateCcw } from 'lucide-react';

import { FieldError, FormError } from '@/components/shared/form-feedback';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { INITIAL_FORM_STATE, type FormState } from '@/lib/form-state';

type VerificationAction = (state: FormState, formData: FormData) => Promise<FormState>;

interface TripVerificationPanelProps {
  tripId: string;
  verificationStatus: VerificationStatus;
  canVerify: boolean;
  canReturn: boolean;
  driverFilled: boolean;
  crewFilled: boolean;
  verificationNotes: string | null;
  verifiedByName: string | null;
  verifiedAtLabel: string | null;
  verifyAction: VerificationAction;
  returnAction: VerificationAction;
}

export function TripVerificationPanel({
  tripId,
  verificationStatus,
  canVerify,
  canReturn,
  driverFilled,
  crewFilled,
  verificationNotes,
  verifiedByName,
  verifiedAtLabel,
  verifyAction,
  returnAction,
}: TripVerificationPanelProps) {
  const [verifyState, verifyFormAction, verifyPending] = useActionState<FormState, FormData>(
    verifyAction,
    INITIAL_FORM_STATE,
  );
  const [returnState, returnFormAction, returnPending] = useActionState<FormState, FormData>(
    returnAction,
    INITIAL_FORM_STATE,
  );
  const [showReturnForm, setShowReturnForm] = useState(false);
  const verifyErrors = verifyState.fieldErrors ?? {};
  const returnErrors = returnState.fieldErrors ?? {};
  const reviewer = verifiedByName ?? 'Owner';
  const reviewerLine = verifiedAtLabel ? `${reviewer} · ${verifiedAtLabel}` : reviewer;

  if (verificationStatus === 'dikembalikan') {
    return (
      <div className="space-y-2">
        <div className="flex gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
          <div>
            <p className="font-medium text-foreground">Dikembalikan untuk diperbaiki</p>
            <p className="mt-0.5 whitespace-pre-wrap">
              {verificationNotes ?? 'Owner meminta laporan diperiksa kembali.'}
            </p>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Dikembalikan oleh {reviewerLine}. Setelah Sopir atau ABK menyimpan perbaikan, trip kembali
          ke antrean verifikasi.
        </p>
      </div>
    );
  }

  if (verificationStatus === 'terverifikasi') {
    return (
      <div className="space-y-3">
        <div className="flex gap-2 rounded-lg border border-success/20 bg-success/10 px-3 py-2.5 text-sm text-success">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium">Terverifikasi</p>
            <p className="mt-0.5 text-muted-foreground">
              Diverifikasi oleh {reviewerLine}. Data trip terkunci.
            </p>
          </div>
        </div>

        {canReturn ? (
          showReturnForm ? (
            <form action={returnFormAction} noValidate className="space-y-3">
              <input type="hidden" name="tripId" value={tripId} />
              <FormError message={returnState.message} />
              <div className="space-y-2">
                <Label htmlFor={`reopen-notes-${tripId}`}>Alasan membuka kembali</Label>
                <Textarea
                  id={`reopen-notes-${tripId}`}
                  name="notes"
                  disabled={returnPending}
                  maxLength={1000}
                  placeholder="Contoh: nominal BBM perlu dicocokkan ulang dengan nota."
                  aria-invalid={returnErrors.notes ? true : undefined}
                  aria-describedby={returnErrors.notes ? `reopen-notes-error-${tripId}` : undefined}
                  className="min-h-24"
                />
                <FieldError id={`reopen-notes-error-${tripId}`} message={returnErrors.notes?.[0]} />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" variant="destructive" disabled={returnPending}>
                  {returnPending ? (
                    <>
                      <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                      Membuka...
                    </>
                  ) : (
                    'Buka kembali trip'
                  )}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={returnPending}
                  onClick={() => setShowReturnForm(false)}
                >
                  Batal
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-2">
              <Button type="button" variant="outline" onClick={() => setShowReturnForm(true)}>
                <RotateCcw aria-hidden="true" />
                Buka kembali untuk perbaikan
              </Button>
              <p className="text-xs text-muted-foreground">
                Tindakan ini membuka data yang terkunci dan mengembalikan trip ke Sopir/ABK.
              </p>
            </div>
          )
        ) : null}
      </div>
    );
  }

  if (!canVerify) {
    const missingReporter = !driverFilled ? 'Sopir' : !crewFilled ? 'ABK' : 'Sopir dan ABK';

    return (
      <div className="flex gap-2 rounded-lg border border-dashed px-3 py-2.5 text-sm text-muted-foreground">
        <LockKeyhole className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span>
          Menunggu laporan {missingReporter} sebelum dapat diverifikasi. Laporan yang sudah masuk
          tetap dapat diperiksa sekarang.
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2 rounded-lg border border-warning/25 bg-warning/10 px-3 py-2.5 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
        <span>Laporan sudah lengkap. Periksa data lalu verifikasi atau kembalikan.</span>
      </div>

      <FormError message={verifyState.message} />
      <form action={verifyFormAction} noValidate className="space-y-2">
        <input type="hidden" name="tripId" value={tripId} />
        <Button type="submit" size="lg" disabled={verifyPending} className="h-11 w-full sm:w-auto">
          {verifyPending ? (
            <>
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              Memverifikasi...
            </>
          ) : (
            'Verifikasi trip'
          )}
        </Button>
        <FieldError id={`verify-trip-error-${tripId}`} message={verifyErrors.tripId?.[0]} />
      </form>

      {canReturn ? (
        showReturnForm ? (
          <form action={returnFormAction} noValidate className="space-y-3 border-t pt-3">
            <input type="hidden" name="tripId" value={tripId} />
            <FormError message={returnState.message} />
            <div className="space-y-2">
              <Label htmlFor={`return-notes-${tripId}`}>Catatan untuk Sopir/ABK</Label>
              <Textarea
                id={`return-notes-${tripId}`}
                name="notes"
                disabled={returnPending}
                maxLength={1000}
                placeholder="Contoh: foto nota BBM kurang jelas, mohon unggah ulang."
                aria-invalid={returnErrors.notes ? true : undefined}
                aria-describedby={returnErrors.notes ? `return-notes-error-${tripId}` : undefined}
                className="min-h-24"
              />
              <FieldError id={`return-notes-error-${tripId}`} message={returnErrors.notes?.[0]} />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" variant="destructive" disabled={returnPending}>
                {returnPending ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                    Mengembalikan...
                  </>
                ) : (
                  'Kembalikan trip'
                )}
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={returnPending}
                onClick={() => setShowReturnForm(false)}
              >
                Batal
              </Button>
            </div>
          </form>
        ) : (
          <Button type="button" variant="outline" onClick={() => setShowReturnForm(true)}>
            Kembalikan dengan catatan
          </Button>
        )
      ) : null}
    </div>
  );
}
