import type { Metadata } from 'next';

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowDownLeft, ArrowLeft, ArrowUpRight, Clock, Info, LockKeyhole, Ship, Users } from 'lucide-react';

import { SavedBanner } from '@/components/shared/form-feedback';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DIRECTION_LABELS, formatRouteLabel } from '@/features/master-data/labels';
import { saveDriverTripReportAction } from '@/features/voyages/actions';
import { DriverTripForm } from '@/features/voyages/components/driver-trip-form';
import { CompletenessBadge, VerificationBadge } from '@/features/voyages/components/status-badges';
import { TRIP_DIRECTION_LABELS, formatVoyageLabel } from '@/features/voyages/labels';
import { getDriverVoyageById } from '@/features/voyages/queries';
import { canEditDriverReport } from '@/features/voyages/rules';
import { formatDateOnlyFull, formatWibDateTime, formatWibDateTimeLocal } from '@/lib/date';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Laporan Pelayaran',
};

interface DriverVoyagePageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}

export default async function DriverVoyagePage({ params, searchParams }: DriverVoyagePageProps) {
  const user = await requireRole('sopir');
  const { id } = await params;
  const { saved } = await searchParams;
  const voyage = await getDriverVoyageById(id, user.id);

  if (!voyage) {
    notFound();
  }

  return (
    <div className="space-y-4">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
          <Link href="/sopir">
            <ArrowLeft aria-hidden="true" />
            Kembali
          </Link>
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            {formatVoyageLabel(voyage.voyageNumber)}
          </h1>
          <Badge variant="secondary">Tugas Anda</Badge>
        </div>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {formatDateOnlyFull(voyage.date)}
        </p>
      </div>

      <SavedBanner saved={saved} />

      <Card size="sm">
        <CardContent>
          <dl className="space-y-3 text-sm">
            <div className="flex gap-2">
              <Ship className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div>
                <dt className="text-xs text-muted-foreground">Kapal</dt>
                <dd className="mt-0.5 font-medium">{voyage.vessel?.name ?? '-'}</dd>
              </div>
            </div>
            <div className="flex gap-2">
              <Users className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div>
                <dt className="text-xs text-muted-foreground">ABK bertugas</dt>
                <dd className="mt-0.5 font-medium">
                  {voyage.crew.map((member) => member.user.name).join(', ') || '-'}
                </dd>
                {voyage.crew.some((member) => member.isRecorder) ? (
                  <dd className="mt-0.5 text-xs text-muted-foreground">
                    Pencatat: {voyage.crew.find((member) => member.isRecorder)?.user.name}
                  </dd>
                ) : null}
              </div>
            </div>
          </dl>
        </CardContent>
      </Card>

      {voyage.trips.map((trip) => {
        const canEdit = canEditDriverReport(trip.verificationStatus);

        return (
          <section
            key={trip.id}
            id={`trip-${trip.id}`}
            className="scroll-mt-24"
            aria-label={`Trip ${DIRECTION_LABELS[trip.schedule.direction]}`}
          >
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="flex items-center gap-2">
                    <span
                      className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/15 ring-inset"
                      aria-hidden="true"
                    >
                      {trip.schedule.direction === 'berangkat' ? (
                        <ArrowUpRight className="size-3.5" />
                      ) : (
                        <ArrowDownLeft className="size-3.5" />
                      )}
                    </span>
                    {TRIP_DIRECTION_LABELS[trip.schedule.direction]}
                  </CardTitle>
                  <CompletenessBadge status={trip.completenessStatus} />
                  <VerificationBadge status={trip.verificationStatus} />
                </div>
                <CardDescription>{formatRouteLabel(trip.schedule.route)}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="size-3" aria-hidden="true" />
                  Jadwal berangkat {trip.schedule.departureTime} WIB
                </p>

                {trip.verificationStatus === 'dikembalikan' ? (
                  <div className="flex gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-muted-foreground">
                    <Info className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
                    <span>
                      Dikembalikan Owner
                      {trip.verificationNotes ? `: ${trip.verificationNotes}` : '.'} Perbaiki
                      laporan lalu simpan kembali.
                    </span>
                  </div>
                ) : null}

                {trip.verificationStatus === 'dibatalkan' ? (
                  <div className="flex gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-muted-foreground">
                    <Info className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
                    <span>
                      Trip dibatalkan Owner
                      {trip.cancellationReason ? `: ${trip.cancellationReason}` : '.'} Trip ini
                      tidak beroperasi dan laporannya tidak dapat diubah.
                    </span>
                  </div>
                ) : null}

                {canEdit ? (
                  <DriverTripForm
                    action={saveDriverTripReportAction}
                    tripId={trip.id}
                    actualDeparture={
                      trip.actualDeparture ? formatWibDateTimeLocal(trip.actualDeparture) : ''
                    }
                    actualArrival={
                      trip.actualArrival ? formatWibDateTimeLocal(trip.actualArrival) : ''
                    }
                    issueNotes={trip.issueNotes ?? ''}
                  />
                ) : (
                  <div className="space-y-3">
                    <div
                      className={`flex gap-2 rounded-lg border px-3 py-2.5 text-sm ${
                        trip.verificationStatus === 'dibatalkan'
                          ? 'border-destructive/20 bg-destructive/10 text-destructive'
                          : 'border-success/20 bg-success/10 text-success'
                      }`}
                    >
                      <LockKeyhole className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                      <span>
                        {trip.verificationStatus === 'dibatalkan'
                          ? 'Trip sudah dibatalkan dan laporan tidak dapat diubah.'
                          : 'Laporan sudah terverifikasi dan tidak dapat diubah.'}
                      </span>
                    </div>
                    <dl className="grid gap-3 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="text-xs text-muted-foreground">Berangkat aktual</dt>
                        <dd className="mt-0.5 font-medium">
                          {trip.actualDeparture
                            ? `${formatWibDateTime(trip.actualDeparture)} WIB`
                            : '-'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">Tiba aktual</dt>
                        <dd className="mt-0.5 font-medium">
                          {trip.actualArrival
                            ? `${formatWibDateTime(trip.actualArrival)} WIB`
                            : '-'}
                        </dd>
                      </div>
                      {trip.issueNotes ? (
                        <div className="sm:col-span-2">
                          <dt className="text-xs text-muted-foreground">Kendala</dt>
                          <dd className="mt-0.5 whitespace-pre-wrap">{trip.issueNotes}</dd>
                        </div>
                      ) : null}
                    </dl>
                  </div>
                )}
              </CardContent>
            </Card>
          </section>
        );
      })}
    </div>
  );
}
