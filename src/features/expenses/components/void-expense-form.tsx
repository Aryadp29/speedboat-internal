'use client';

import { useActionState } from 'react';

import { LoaderCircle } from 'lucide-react';

import { FormError } from '@/components/shared/form-feedback';
import { Button } from '@/components/ui/button';
import { INITIAL_FORM_STATE, type FormState } from '@/lib/form-state';

type VoidExpenseAction = (state: FormState, formData: FormData) => Promise<FormState>;

interface VoidExpenseFormProps {
  action: VoidExpenseAction;
  tripId: string;
  expenseId: string;
}

export function VoidExpenseForm({ action, tripId, expenseId }: VoidExpenseFormProps) {
  const [state, formAction, isPending] = useActionState<FormState, FormData>(
    action,
    INITIAL_FORM_STATE,
  );

  return (
    <form action={formAction} noValidate className="space-y-2">
      <input type="hidden" name="tripId" value={tripId} />
      <input type="hidden" name="expenseId" value={expenseId} />
      <FormError message={state.message} />
      <Button type="submit" variant="destructive" size="sm" disabled={isPending}>
        {isPending ? (
          <>
            <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
            Membatalkan...
          </>
        ) : (
          'Batalkan'
        )}
      </Button>
    </form>
  );
}
