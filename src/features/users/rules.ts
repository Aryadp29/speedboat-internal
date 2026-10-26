import type { Role } from '@prisma/client';

interface UserChangeRuleInput {
  actorId: string;
  targetId: string;
  targetRole: Role;
  targetActive: boolean;
  nextRole: Role;
  nextActive: boolean;
  activeOwnerCount: number;
}

/**
 * Keeps an owner from locking themselves out or removing the last active owner.
 * The database check is repeated inside the update transaction.
 */
export function getUserChangeRuleError(input: UserChangeRuleInput): string | null {
  if (input.targetId === input.actorId) {
    if (!input.nextActive) {
      return 'Anda tidak dapat menonaktifkan akun sendiri.';
    }

    if (input.nextRole !== 'owner') {
      return 'Anda tidak dapat mengubah role akun sendiri.';
    }
  }

  const removesActiveOwner =
    input.targetRole === 'owner' &&
    input.targetActive &&
    (input.nextRole !== 'owner' || !input.nextActive);

  if (removesActiveOwner && input.activeOwnerCount <= 1) {
    return 'Minimal harus ada satu akun owner yang aktif.';
  }

  return null;
}
