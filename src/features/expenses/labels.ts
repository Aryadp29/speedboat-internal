import type { ExpenseType } from '@prisma/client';

export const EXPENSE_TYPE_LABELS: Record<ExpenseType, string> = {
  bbm: 'BBM',
  lainnya: 'Lainnya',
};

const litersFormatter = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 2,
});

export function formatFuelLiters(value: number | string): string {
  return `${litersFormatter.format(Number(value))} L`;
}
