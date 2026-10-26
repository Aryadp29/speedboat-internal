import 'server-only';

import { Prisma } from '@prisma/client';

import { isTransactionConflictError, isUniqueConstraintError } from '@/server/prisma-errors';

import { prisma } from './db';

const MAX_TRANSACTION_ATTEMPTS = 3;

/**
 * Retries serializable transactions when PostgreSQL detects a transient
 * read/write dependency. Business failures are returned normally by the
 * callback and are never retried.
 */
export async function runSerializableTransaction<T>(
  operation: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  for (let attempt = 0; attempt < MAX_TRANSACTION_ATTEMPTS; attempt += 1) {
    try {
      return await prisma.$transaction(operation, {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      });
    } catch (error) {
      const canRetry =
        attempt < MAX_TRANSACTION_ATTEMPTS - 1 &&
        (isTransactionConflictError(error) || isUniqueConstraintError(error));

      if (!canRetry) {
        throw error;
      }
    }
  }

  throw new Error('Transaction retry loop exhausted');
}
