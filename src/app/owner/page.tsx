import type { Metadata } from 'next';

import { Database, LockKeyhole, ShieldCheck } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { requireRole } from '@/server/auth/guard';
import { getRoleLabel } from '@/server/auth/roles';

export const metadata: Metadata = {
  title: 'Dasbor Owner',
};

const foundationCards = [
  {
    icon: LockKeyhole,
    title: 'Akses terkunci',
    description:
      'Area owner hanya dapat dibuka oleh akun Owner. Role lain diarahkan kembali ke area masing-masing.',
  },
  {
    icon: ShieldCheck,
    title: 'Sesi aman',
    description:
      'Sesi disimpan pada cookie httpOnly bertanda tangan. Akun nonaktif langsung kehilangan akses.',
  },
  {
    icon: Database,
    title: 'Master data siap',
    description:
      'Akun pengguna, kapal, rute, dan jadwal dapat dikelola dari menu Master data. Pelayaran dan laporan menyusul bertahap.',
  },
];

export default async function OwnerDashboardPage() {
  const user = await requireRole('owner');
  const roleLabel = getRoleLabel(user.role);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="success">Sesi aktif</Badge>
          <Badge variant="secondary">Fase 3 — Master data</Badge>
        </div>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight md:text-3xl">
          Selamat datang, {user.name}
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Login, sesi, dan master data sudah berjalan. Gunakan menu Master data untuk mengelola
          akun, kapal, rute, dan jadwal.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {foundationCards.map(({ icon: Icon, title, description }) => (
          <Card key={title}>
            <CardHeader>
              <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-4" aria-hidden="true" />
              </div>
              <CardTitle>{title}</CardTitle>
              <CardDescription className="leading-relaxed">{description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Akun Anda</CardTitle>
          <CardDescription>Informasi akun yang sedang digunakan.</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-medium text-muted-foreground">Nama</dt>
              <dd className="mt-1 text-sm font-medium">{user.name}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">Username</dt>
              <dd className="mt-1 text-sm font-medium">@{user.username}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">Role</dt>
              <dd className="mt-1">
                <Badge variant="secondary">{roleLabel}</Badge>
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
