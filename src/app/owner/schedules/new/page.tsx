import type { Metadata } from 'next';

import Link from 'next/link';
import { ArrowLeft, MapPin } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScheduleForm } from '@/features/master-data/components/schedule-form';
import { createScheduleAction } from '@/features/master-data/actions';
import { listRouteOptions } from '@/features/master-data/queries';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Tambah Jadwal',
};

export default async function NewSchedulePage() {
  await requireRole('owner');
  const routes = await listRouteOptions();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
          <Link href="/owner/schedules">
            <ArrowLeft aria-hidden="true" />
            Kembali ke jadwal
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Tambah Jadwal</h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Satu jadwal mewakili satu arah perjalanan. Buat jadwal berangkat dan pulang secara
          berpasangan.
        </p>
      </div>

      {routes.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Rute belum tersedia</CardTitle>
            <CardDescription>
              Tambahkan rute terlebih dahulu sebelum membuat jadwal.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/owner/routes/new">
                <MapPin aria-hidden="true" />
                Tambah rute
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Data jadwal</CardTitle>
            <CardDescription>Kombinasi rute, nomor voyage, dan arah harus unik.</CardDescription>
          </CardHeader>
          <CardContent>
            <ScheduleForm
              mode="create"
              action={createScheduleAction}
              routes={routes}
              initialValues={{
                routeId: routes[0]?.id ?? '',
                departureTime: '06:00',
                voyageNumber: '1',
                direction: 'berangkat',
              }}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
