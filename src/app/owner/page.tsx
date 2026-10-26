import type { Metadata } from 'next';

import Link from 'next/link';
import { CalendarDays, Database, LockKeyhole, ShieldCheck } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
    description: 'Akun pengguna, kapal, rute, dan jadwal dapat dikelola dari menu Master data.',
  },
  {
    icon: CalendarDays,
    title: 'Pelayaran harian',
    description:
      'Dua pelayaran dibuat otomatis dari jadwal. Tetapkan kapal, sopir, dan ABK pada menu Pelayaran.',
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
          <Badge variant="secondary">Fase 5 — Pencatatan</Badge>
        </div>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight md:text-3xl">
          Selamat datang, {user.name}
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Pelayaran harian dibuat otomatis dari jadwal. Setelah penugasan, ABK pencatat dapat
          mengisi penumpang, BBM, pengeluaran, dan foto nota dari area ABK.
        </p>
        <div className="mt-4">
          <Button asChild className="h-10">
            <Link href="/owner/voyages">
              <CalendarDays aria-hidden="true" />
              Buka pelayaran hari ini
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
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
