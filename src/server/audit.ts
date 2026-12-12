import 'server-only';

import type { Prisma } from '@prisma/client';

import { prisma } from '@/server/db';

interface AuditLogInput {
  userId: string;
  action: string;
  entity: string;
  entityId: string;
  /**
   * Konteks tambahan untuk penelusuran, misalnya alasan pembatalan atau nilai
   * yang berubah. Jangan pernah menyimpan password, token, atau data pribadi
   * yang tidak diperlukan.
   */
  metadata?: Prisma.InputJsonValue;
}

/**
 * Writes an audit entry without making the caller fail when logging fails.
 * Authentication is already a durable database operation; a logging outage
 * should not lock staff out of the system.
 */
export async function recordAuditLog(input: AuditLogInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: input.userId,
        action: input.action,
        entity: input.entity,
        entityId: input.entityId,
        metadata: input.metadata,
      },
    });
  } catch (error) {
    console.error('Failed to write audit log', error);
  }
}
