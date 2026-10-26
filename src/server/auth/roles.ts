import type { Role } from '@prisma/client';

const ROLE_HOME: Record<Role, string> = {
  owner: '/owner',
  sopir: '/sopir',
  abk: '/abk',
};

const ROLE_LABEL: Record<Role, string> = {
  owner: 'Owner',
  sopir: 'Sopir',
  abk: 'ABK',
};

export function getRoleHome(role: Role): string {
  return ROLE_HOME[role] ?? '/login';
}

export function getRoleLabel(role: Role): string {
  return ROLE_LABEL[role] ?? 'Pengguna';
}
