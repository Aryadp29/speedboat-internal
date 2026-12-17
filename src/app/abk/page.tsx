import type { Metadata } from 'next';

import Link from 'next/link';
import { AlertTriangle, CalendarDays, ClipboardList, Info, Ship, Users } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { WorkerDaySummaryCards } from '@/features/voyages/components/worker-day-summary';
import { WorkerVoyageCard } from '@/features/voyages/components/worker-voyage-card';
import { summarizeWorkerDay } from '@/features/voyages/dashboard';
import { ensureVoyagesForDate } from '@/features/voyages/generation';
import { listCrewVoyagesForDate } from '@/features/voyages/queries';
import { formatDateOnlyFull, getWibDateOnly } from '@/lib/date';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Beranda ABK',
};

export default async function AbkDashboardPage() {
  const user = await requireRole('abk');
  const today = getWibDateOnly();

  await ensureVoyagesForDate(today);
  const voyages = await listCrewVoyagesForDate(user.id, today);
  const trips = voyages.flatMap((voyage) => voyage.trips);
  const summary = summarizeWorkerDay(trips, 'abk');

  return (
    <div className="space-y-4">
      <div className="animate-enter relative overflow-hidden rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/10 via-card to-accent/5 p-5 shadow-sm">
        <div
          className="pointer-events-none absolute -top-10 -right-8 size-32 rounded-full bg-primary/10 blur-2xl"
          aria-hidden="true"
        />
        <div className="relative">
          <Badge variant="secondary">
            <Users className="size-3" aria-hidden="true" />
            ABK
          </Badge>
          <h1 className="gradient-text mt-3 text-2xl font-bold tracking-tight md:text-3xl">
            Halo, {user.name}
          </h1>
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarDays className="size-3.5" aria-hidden="true" />
            {formatDateOnlyFull(today)}
          </p>
        </div>
      </div>

      <WorkerDaySummaryCards summary={summary} voyageCount={voyages.length} role="abk" />

      {summary.returned > 0 ? (
        <div className="flex gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
          <p>
            Ada {summary.returned} leg yang dikembalikan Owner. Baca catatan pada kartu pelayaran,
            lalu perbaiki laporan Anda.
          </p>
        </div>
      ) : null}

      {voyages.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="size-4 text-primary" aria-hidden="true" />
              Tugas hari ini
            </CardTitle>
            <CardDescription>
              Hanya pelayaran tempat Anda bertugas yang ditampilkan.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-dashed px-4 py-8 text-center">
              <Ship className="mx-auto size-8 text-muted-foreground" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium">Belum ada tugas</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Hubungi Owner bila pelayaran hari ini belum ditugaskan kepada Anda.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="stagger-children space-y-3">
          {voyages.map((voyage) => (
            <WorkerVoyageCard
              key={voyage.id}
              voyage={voyage}
              role="abk"
              userId={user.id}
              href={`/abk/voyages/${voyage.id}`}
            />
          ))}
        </div>
      )}

      <Card size="sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardList className="size-4 text-primary" aria-hidden="true" />
            Pencatatan
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs leading-relaxed text-muted-foreground">
            Hanya ABK yang ditandai sebagai pencatat yang dapat mengisi penumpang, BBM, pengeluaran,
            dan foto nota. Laporan yang sudah disimpan langsung masuk antrean Owner, tetapi baru
            dapat diverifikasi setelah laporan Sopir juga lengkap.
          </p>
          {summary.readyForReview > 0 ? (
            <p className="flex items-start gap-1.5 rounded-md bg-primary/5 px-2.5 py-2 text-xs leading-relaxed text-muted-foreground">
              <Info className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
              {summary.readyForReview} leg sudah lengkap dan siap diperiksa Owner.
            </p>
          ) : null}
          <Button asChild variant="outline" className="h-10 w-full">
            <Link href="/abk">Muat ulang tugas</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
