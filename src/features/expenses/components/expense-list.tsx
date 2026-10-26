import type { ExpenseType } from '@prisma/client';

import { ReceiptText } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { formatWibDateTime } from '@/lib/date';
import { formatRupiah } from '@/lib/format';
import type { FormState } from '@/lib/form-state';

import { EXPENSE_TYPE_LABELS, formatFuelLiters } from '../labels';
import { sumExpenseAmounts } from '../rules';
import { VoidExpenseForm } from './void-expense-form';

interface ExpenseView {
  id: string;
  type: ExpenseType;
  liters: number | string | { toString(): string } | null;
  amount: number;
  description: string | null;
  receiptPhotoPath: string | null;
  createdAt: Date;
  createdBy: {
    name: string;
  };
}

type VoidExpenseAction = (state: FormState, formData: FormData) => Promise<FormState>;

interface ExpenseListProps {
  tripId: string;
  expenses: ExpenseView[];
  canVoid?: boolean;
  voidAction?: VoidExpenseAction;
}

export function ExpenseList({ tripId, expenses, canVoid = false, voidAction }: ExpenseListProps) {
  if (expenses.length === 0) {
    return (
      <p className="rounded-lg border border-dashed px-3 py-4 text-xs text-muted-foreground">
        Belum ada pengeluaran yang dicatat.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="divide-y rounded-lg border">
        {expenses.map((expense) => (
          <div key={expense.id} className="space-y-3 p-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={expense.type === 'bbm' ? 'default' : 'secondary'}>
                    {EXPENSE_TYPE_LABELS[expense.type]}
                  </Badge>
                  <p className="text-sm font-medium">{formatRupiah(expense.amount)}</p>
                  {expense.liters !== null ? (
                    <span className="text-xs text-muted-foreground">
                      {formatFuelLiters(expense.liters.toString())}
                    </span>
                  ) : null}
                </div>
                {expense.description ? (
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {expense.description}
                  </p>
                ) : null}
                <p className="mt-1 text-[0.7rem] text-muted-foreground">
                  Dicatat {expense.createdBy.name} · {formatWibDateTime(expense.createdAt)} WIB
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {expense.receiptPhotoPath ? (
                  <a
                    href={`/api/receipts/${expense.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors hover:bg-muted"
                  >
                    <ReceiptText className="size-3.5" aria-hidden="true" />
                    Lihat nota
                  </a>
                ) : (
                  <span className="text-xs text-muted-foreground">Nota tidak tersedia</span>
                )}

                {canVoid && expense.type === 'lainnya' && voidAction ? (
                  <VoidExpenseForm action={voidAction} tripId={tripId} expenseId={expense.id} />
                ) : null}
              </div>
            </div>
          </div>
        ))}
      </div>

      <p className="text-right text-xs text-muted-foreground">
        Total pengeluaran:{' '}
        <span className="font-medium text-foreground">
          {formatRupiah(sumExpenseAmounts(expenses))}
        </span>
      </p>
    </div>
  );
}
