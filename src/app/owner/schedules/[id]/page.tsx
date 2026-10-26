import type { Metadata } from 'next';

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Info } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScheduleForm } from '@/features/master-data/components/schedule-form';
import { updateScheduleAction } from '@/features/master-data/actions';
import { DIRECTION_LABELS } from '@/features/master-data/labels';
import { getScheduleById, listRouteOptions } from '@/features/master-data/queries';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Ubah Jadwal',
};

interface EditSchedulePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditSchedulePage({ params }: EditSchedulePageProps) {
  await requireRole('owner');
  const { id } = await params;
  const [schedule, routes] = await Promise.all([getScheduleById(id), listRouteOptions()]);

  if (!schedule) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
          <Link href="/owner/schedules">
            <ArrowLeft aria-hidden="true" />
            Kembali ke jadwal
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Ubah Jadwal</h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Perbarui rute, jam berangkat, nomor voyage, atau arah.
        </p>
      </div>

      {schedule._count.trips > 0 ? (
        <div className="flex gap-2 rounded-lg border border-warning/25 bg-warning/10 px-3 py-2.5 text-sm text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
          <span>
            Jadwal ini dipakai pada {schedule._count.trips} trip. Perubahan akan memengaruhi label
            perencanaan pada data lama, tetapi waktu aktual dan catatan trip tidak berubah.
          </span>
        </div>
      ) : null}

      {routes.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Rute belum tersedia</CardTitle>
            <CardDescription>Tambahkan rute sebelum mengubah jadwal.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/owner/routes/new">Tambah rute</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>
              Voyage {schedule.voyageNumber} · {DIRECTION_LABELS[schedule.direction]}
            </CardTitle>
            <CardDescription>Kombinasi rute, nomor voyage, dan arah harus unik.</CardDescription>
          </CardHeader>
          <CardContent>
            <ScheduleForm
              mode="edit"
              action={updateScheduleAction}
              routes={routes}
              initialValues={{
                id: schedule.id,
                routeId: schedule.routeId,
                departureTime: schedule.departureTime,
                voyageNumber: String(schedule.voyageNumber),
                direction: schedule.direction,
              }}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
