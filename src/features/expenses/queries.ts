import 'server-only';

import { prisma } from '@/server/db';

export async function getReceiptExpenseById(expenseId: string) {
  return prisma.expense.findUnique({
    where: { id: expenseId },
    select: {
      id: true,
      receiptPhotoPath: true,
      type: true,
      trip: {
        select: {
          voyage: {
            select: {
              driverId: true,
              crew: {
                select: {
                  userId: true,
                },
              },
            },
          },
        },
      },
    },
  });
}
