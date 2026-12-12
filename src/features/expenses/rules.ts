import type { VerificationStatus } from '@prisma/client';

export function canEditCrewReport(status: VerificationStatus): boolean {
  return status === 'menunggu' || status === 'dikembalikan';
}

export function sumExpenseAmounts(expenses: Array<{ amount: number }>): number {
  return expenses.reduce((total, expense) => total + expense.amount, 0);
}
