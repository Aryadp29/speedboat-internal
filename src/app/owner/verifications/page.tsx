import type { Metadata } from 'next';

import Link from 'next/link';
import { ArrowRight, ClipboardCheck } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatRouteLabel } from '@/features/master-data/labels';
import { CompletenessBadge } from '@/features/voyages/components/status-badges';
import { TRIP_DIRECTION_LABELS, formatVoyageLabel } from '@/features/voyages/labels';
import { hasCompleteTripReport } from '@/features/verification/rules';
import { listTripsAwaitingVerification } from '@/features/verification/queries';
import { formatDateOnlyFull } from '@/lib/date';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Verifikasi',
};

export default async function VerificationQueuePage() {
  await requireRole('owner');
  const trips = await listTripsAwaitingVerification();
  const readyCount = trips.filter(hasCompleteTripReport).length;
  const waitingCount = trips.length - readyCount;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium text-primary">Operasional</p>
          <Badge variant="secondary">Fase 6 — Verifikasi</Badge>
        </div>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">Verifikasi</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Laporan yang sudah diisi langsung masuk ke antrean ini. Verifikasi baru tersedia setelah
          laporan Sopir dan ABK lengkap; verifikasi mengunci data, sedangkan pengembalian meminta
          perbaikan.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="flex items-center gap-2">
              <ClipboardCheck className="size-4 text-primary" aria-hidden="true" />
              Antrean verifikasi
            </CardTitle>
            <Badge variant={readyCount > 0 ? 'success' : 'outline'}>{readyCount} siap</Badge>
            {waitingCount > 0 ? <Badge variant="warning">{waitingCount} menunggu</Badge> : null}
          </div>
          <CardDescription>
            Diurutkan dari yang paling lama. Laporan yang belum lengkap tetap tampil agar Owner tahu
            bagian mana yang masih ditunggu.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {trips.length === 0 ? (
            <div className="space-y-3 rounded-lg border border-dashed px-4 py-8 text-center">
              <p className="text-sm font-medium">Tidak ada laporan yang masuk.</p>
              <p className="text-xs text-muted-foreground">
                Trip akan muncul di sini setelah Sopir atau ABK menyimpan laporannya.
              </p>
              <Button asChild variant="outline" className="h-10">
                <Link href="/owner/voyages">Buka pelayaran</Link>
              </Button>
            </div>
          ) : (
            <div className="divide-y rounded-lg border">
              {trips.map((trip) => {
                const complete = hasCompleteTripReport(trip);
                const missingReporter = trip.driverFilledAt === null ? 'Sopir' : 'ABK';

                return (
                  <div
                    key={trip.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-medium">{formatDateOnlyFull(trip.date)}</p>
                        <Badge variant="outline">
                          {formatVoyageLabel(trip.voyage.voyageNumber)}
                        </Badge>
                        <CompletenessBadge status={trip.completenessStatus} />
                        {complete ? (
                          <Badge variant="success">Siap diverifikasi</Badge>
                        ) : (
                          <Badge variant="warning">Menunggu laporan {missingReporter}</Badge>
                        )}
                      </div>
                      <p className="text-sm">
                        <span className="font-medium">
                          {TRIP_DIRECTION_LABELS[trip.schedule.direction]}
                        </span>{' '}
                        <span className="text-muted-foreground">
                          {formatRouteLabel(trip.schedule.route)}
                        </span>
                      </p>
                      <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span>Kapal: {trip.voyage.vessel?.name ?? '-'}</span>
                        <span>Sopir: {trip.voyage.driver?.name ?? '-'}</span>
                        <span>ABK: {trip.crewFilledBy?.name ?? '-'}</span>
                        <span>Penumpang: {trip.passengerCount ?? '-'} orang</span>
                      </p>
                    </div>

                    <Button
                      asChild
                      variant={complete ? 'default' : 'outline'}
                      className="h-10 shrink-0"
                    >
                      <Link href={`/owner/voyages/${trip.voyage.id}#trip-${trip.id}`}>
                        Periksa
                        <ArrowRight aria-hidden="true" />
                      </Link>
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
