import 'server-only';

import bcrypt from 'bcryptjs';
import type { Role } from '@prisma/client';

import { prisma } from '@/server/db';

const DUMMY_PASSWORD_HASH = '$2b$12$gj3f.2e02qXVG9rs4IjcVuuKNqH.CAeahqxwD/BKbkPH0bieASCy2';

export interface AuthenticatedUser {
  id: string;
  name: string;
  username: string;
  role: Role;
}

/**
 * Verifies credentials against the database.
 * A dummy hash is used when the username does not exist so both failure paths
 * perform a bcrypt comparison.
 */
export async function authenticateUser(
  username: string,
  password: string,
): Promise<AuthenticatedUser | null> {
  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      name: true,
      username: true,
      role: true,
      active: true,
      passwordHash: true,
    },
  });

  let passwordMatches = false;

  try {
    passwordMatches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);
  } catch {
    passwordMatches = false;
  }

  if (!user || !user.active || !passwordMatches) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    username: user.username,
    role: user.role,
  };
}
