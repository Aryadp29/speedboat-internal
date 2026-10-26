import type { ReactNode } from 'react';

import { WorkerShell } from '@/components/layout/worker-shell';
import { requireRole } from '@/server/auth/guard';

export default async function SopirLayout({ children }: { children: ReactNode }) {
  const user = await requireRole('sopir');

  return (
    <WorkerShell user={user} homeHref="/sopir">
      {children}
    </WorkerShell>
  );
}
