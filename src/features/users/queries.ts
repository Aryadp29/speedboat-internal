import 'server-only';

import { prisma } from '@/server/db';

const userListSelect = {
  id: true,
  name: true,
  username: true,
  role: true,
  phone: true,
  active: true,
  createdAt: true,
} as const;

const userDetailSelect = {
  id: true,
  name: true,
  username: true,
  role: true,
  phone: true,
  active: true,
} as const;

export async function listUsers() {
  return prisma.user.findMany({
    orderBy: [{ role: 'asc' }, { name: 'asc' }],
    select: userListSelect,
  });
}

export async function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: userDetailSelect,
  });
}

export async function countActiveOwners(): Promise<number> {
  return prisma.user.count({
    where: { role: 'owner', active: true },
  });
}
