import type { ReactNode } from 'react';

import { WorkerShell } from '@/components/layout/worker-shell';
import { requireRole } from '@/server/auth/guard';

export default async function AbkLayout({ children }: { children: ReactNode }) {
  const user = await requireRole('abk');

  return (
    <WorkerShell user={user} homeHref="/abk">
      {children}
    </WorkerShell>
  );
}
