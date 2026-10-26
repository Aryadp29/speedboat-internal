import type { Metadata } from 'next';

import Link from 'next/link';
import { ArrowRight, CalendarDays, ClipboardList, Clock, Ship, Users } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DIRECTION_LABELS, formatRouteLabel } from '@/features/master-data/labels';
import { CompletenessBadge, VerificationBadge } from '@/features/voyages/components/status-badges';
import { ensureVoyagesForDate } from '@/features/voyages/generation';
import { formatVoyageLabel } from '@/features/voyages/labels';
import { listCrewVoyagesForDate } from '@/features/voyages/queries';
import { summarizeVoyageCompleteness } from '@/features/voyages/rules';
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

  return (
    <div className="space-y-4">
      <div>
        <Badge variant="secondary">ABK</Badge>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Halo, {user.name}</h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {formatDateOnlyFull(today)}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarDays className="size-4 text-primary" aria-hidden="true" />
            Tugas hari ini
          </CardTitle>
          <CardDescription>Hanya pelayaran tempat Anda bertugas yang ditampilkan.</CardDescription>
        </CardHeader>
        <CardContent>
          {voyages.length === 0 ? (
            <div className="rounded-lg border border-dashed px-4 py-8 text-center">
              <Ship className="mx-auto size-8 text-muted-foreground" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium">Belum ada tugas</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Hubungi Owner bila pelayaran hari ini belum ditugaskan kepada Anda.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {voyages.map((voyage) => {
                const membership = voyage.crew.find((member) => member.userId === user.id);

                return (
                  <Link
                    key={voyage.id}
                    href={`/abk/voyages/${voyage.id}`}
                    className="block rounded-xl border bg-background p-4 transition-colors hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold">{formatVoyageLabel(voyage.voyageNumber)}</p>
                          <Badge variant={membership?.isRecorder ? 'success' : 'outline'}>
                            {membership?.isRecorder ? 'Pencatat' : 'ABK'}
                          </Badge>
                        </div>
                        <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                          <Ship className="size-4 shrink-0" aria-hidden="true" />
                          {voyage.vessel?.name ?? 'Kapal belum ditugaskan'}
                        </p>
                      </div>
                      <ArrowRight
                        className="mt-1 size-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <CompletenessBadge status={summarizeVoyageCompleteness(voyage.trips)} />
                      {voyage.trips.map((trip) => (
                        <VerificationBadge key={trip.id} status={trip.verificationStatus} />
                      ))}
                    </div>

                    <div className="mt-4 space-y-2 border-t pt-3">
                      {voyage.trips.map((trip) => (
                        <div
                          key={trip.id}
                          className="flex flex-col gap-1 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between"
                        >
                          <span className="flex items-center gap-1">
                            <Clock className="size-3" aria-hidden="true" />
                            {DIRECTION_LABELS[trip.schedule.direction]} ·{' '}
                            {formatRouteLabel(trip.schedule.route)}
                          </span>
                          <span>{trip.schedule.departureTime} WIB</span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
                      <Users className="size-3" aria-hidden="true" />
                      {voyage.crew.length} ABK · buka detail pelayaran
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Card size="sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardList className="size-4 text-primary" aria-hidden="true" />
            Pencatatan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Hanya ABK yang ditandai sebagai pencatat yang dapat mengisi penumpang, BBM, pengeluaran,
            dan foto nota. Buka detail pelayaran untuk mulai mencatat.
          </p>
          <Button asChild variant="outline" className="mt-3 h-10 w-full">
            <Link href="/abk">Muat ulang tugas</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
