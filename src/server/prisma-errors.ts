import 'server-only';

import { Prisma } from '@prisma/client';

export function isUniqueConstraintError(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}

export function isRecordNotFoundError(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025';
}

export function isTransactionConflictError(error: unknown): boolean {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
    return true;
  }

  // Prisma does not always map PostgreSQL serialization failures and deadlocks
  // to P2034. Keep the original server message as a fallback so the
  // serializable transaction helper can retry them.
  const message = error instanceof Error ? error.message : '';

  return (
    message.includes('40P01') ||
    message.includes('40001') ||
    message.includes('deadlock detected') ||
    message.includes('could not serialize access')
  );
}
