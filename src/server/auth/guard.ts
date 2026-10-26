import 'server-only';

import { cache } from 'react';
import { redirect } from 'next/navigation';
import type { Role } from '@prisma/client';

import { prisma } from '@/server/db';
import { getRoleHome } from './roles';
import { getSessionFromCookie } from './session';

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  role: Role;
}

export const getCurrentUser = cache(async (): Promise<AuthUser | null> => {
  const session = await getSessionFromCookie();

  if (!session) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      username: true,
      role: true,
      active: true,
    },
  });

  if (!user?.active) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    username: user.username,
    role: user.role,
  };
});

export async function requireUser(): Promise<AuthUser> {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  return user;
}

export async function requireRole(role: Role): Promise<AuthUser> {
  const user = await requireUser();

  if (user.role !== role) {
    redirect(getRoleHome(user.role));
  }

  return user;
}

export async function requireGuest(): Promise<void> {
  const user = await getCurrentUser();

  if (user) {
    redirect(getRoleHome(user.role));
  }
}
