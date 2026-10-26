import 'server-only';

import bcrypt from 'bcryptjs';
import { Prisma } from '@prisma/client';

import { prisma } from '@/server/db';
import { isTransactionConflictError, isUniqueConstraintError } from '@/server/prisma-errors';
import { serviceFailure, serviceSuccess, type ServiceResult } from '@/lib/service-result';

import { getUserChangeRuleError } from './rules';
import type { CreateUserInput, UpdateUserInput } from './schemas';

const PASSWORD_ROUNDS = 12;

export async function createUser(input: CreateUserInput): Promise<ServiceResult<{ id: string }>> {
  const passwordHash = await bcrypt.hash(input.password, PASSWORD_ROUNDS);

  try {
    const user = await prisma.user.create({
      data: {
        name: input.name,
        username: input.username,
        passwordHash,
        role: input.role,
        phone: input.phone,
        active: true,
      },
      select: { id: true },
    });

    return serviceSuccess(user);
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return serviceFailure('Username sudah digunakan.', 'username');
    }

    throw error;
  }
}

export async function updateUser(
  actorId: string,
  input: UpdateUserInput,
): Promise<ServiceResult<{ id: string }>> {
  const passwordHash = input.password ? await bcrypt.hash(input.password, PASSWORD_ROUNDS) : null;

  try {
    return await prisma.$transaction(
      async (tx) => {
        const target = await tx.user.findUnique({
          where: { id: input.id },
          select: { id: true, role: true, active: true },
        });

        if (!target) {
          return serviceFailure('Akun tidak ditemukan.');
        }

        const activeOwnerCount = await tx.user.count({
          where: { role: 'owner', active: true },
        });
        const ruleError = getUserChangeRuleError({
          actorId,
          targetId: target.id,
          targetRole: target.role,
          targetActive: target.active,
          nextRole: input.role,
          nextActive: input.active,
          activeOwnerCount,
        });

        if (ruleError) {
          return serviceFailure(ruleError);
        }

        const user = await tx.user.update({
          where: { id: input.id },
          data: {
            name: input.name,
            username: input.username,
            role: input.role,
            phone: input.phone,
            active: input.active,
            ...(passwordHash ? { passwordHash } : {}),
          },
          select: { id: true },
        });

        return serviceSuccess(user);
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return serviceFailure('Username sudah digunakan.', 'username');
    }

    if (isTransactionConflictError(error)) {
      return serviceFailure('Data akun sedang diubah. Silakan coba lagi.');
    }

    throw error;
  }
}
