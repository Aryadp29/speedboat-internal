import type { Metadata } from 'next';

import { ClipboardList, Wallet } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { requireRole } from '@/server/auth/guard';
import { getRoleLabel } from '@/server/auth/roles';

export const metadata: Metadata = {
  title: 'Beranda ABK',
};

export default async function AbkDashboardPage() {
  const user = await requireRole('abk');
  const roleLabel = getRoleLabel(user.role);

  return (
    <div className="space-y-4">
      <div>
        <Badge variant="secondary">Sesi aktif · {roleLabel}</Badge>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Halo, {user.name}</h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Pencatatan penumpang, BBM, dan pengeluaran akan tampil di sini.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardList className="size-4 text-primary" aria-hidden="true" />
            Tugas pencatatan
          </CardTitle>
          <CardDescription>
            Hanya ABK yang ditugaskan sebagai pencatat yang dapat mengisi data pelayaran.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-dashed px-4 py-8 text-center">
            <Wallet className="mx-auto size-8 text-muted-foreground" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium">Belum ada tugas yang ditampilkan</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Fase ini baru menyiapkan login dan pembatasan akses. Form penumpang dan pengeluaran
              ditambahkan pada fase berikutnya.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card size="sm">
        <CardHeader>
          <CardTitle>Akun</CardTitle>
          <CardDescription>@{user.username}</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
