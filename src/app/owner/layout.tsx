import type { ReactNode } from 'react';

import { OwnerShell } from '@/components/layout/owner-shell';
import { requireRole } from '@/server/auth/guard';

export default async function OwnerLayout({ children }: { children: ReactNode }) {
  const user = await requireRole('owner');

  return <OwnerShell user={user}>{children}</OwnerShell>;
}
