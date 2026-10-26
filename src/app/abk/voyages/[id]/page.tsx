import type { Metadata } from 'next';

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Clock, Info, Ship, Users } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DIRECTION_LABELS, formatRouteLabel } from '@/features/master-data/labels';
import { CompletenessBadge, VerificationBadge } from '@/features/voyages/components/status-badges';
import { formatVoyageLabel } from '@/features/voyages/labels';
import { getCrewVoyageById } from '@/features/voyages/queries';
import { formatDateOnlyFull, formatWibDateTime } from '@/lib/date';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Detail Pelayaran',
};

interface CrewVoyagePageProps {
  params: Promise<{ id: string }>;
}

export default async function CrewVoyagePage({ params }: CrewVoyagePageProps) {
  const user = await requireRole('abk');
  const { id } = await params;
  const voyage = await getCrewVoyageById(id, user.id);

  if (!voyage) {
    notFound();
  }

  const membership = voyage.crew.find((member) => member.userId === user.id);

  return (
    <div className="space-y-4">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
          <Link href="/abk">
            <ArrowLeft aria-hidden="true" />
            Kembali
          </Link>
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            {formatVoyageLabel(voyage.voyageNumber)}
          </h1>
          <Badge variant={membership?.isRecorder ? 'success' : 'outline'}>
            {membership?.isRecorder ? 'Anda pencatat' : 'ABK'}
          </Badge>
        </div>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {formatDateOnlyFull(voyage.date)}
        </p>
      </div>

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
                  {voyage.crew
                    .map((member) => `${member.user.name}${member.isRecorder ? ' (pencatat)' : ''}`)
                    .join(', ') || '-'}
                </dd>
              </div>
            </div>
          </dl>
        </CardContent>
      </Card>

      <div className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
        {membership?.isRecorder
          ? 'Anda ditunjuk sebagai pencatat pelayaran ini. Form penumpang, BBM, dan pengeluaran tersedia pada Fase 5.'
          : 'Anda dapat melihat detail pelayaran. Hanya ABK pencatat yang dapat mengisi data penumpang dan pengeluaran.'}
      </div>

      {voyage.trips.map((trip) => (
        <section key={trip.id} aria-label={`Trip ${DIRECTION_LABELS[trip.schedule.direction]}`}>
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle>{DIRECTION_LABELS[trip.schedule.direction]}</CardTitle>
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

              {trip.verificationStatus === 'dikembalikan' && trip.verificationNotes ? (
                <div className="flex gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-muted-foreground">
                  <Info className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
                  <span>Catatan Owner: {trip.verificationNotes}</span>
                </div>
              ) : null}

              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-muted-foreground">Berangkat aktual</dt>
                  <dd className="mt-0.5 font-medium">
                    {trip.actualDeparture
                      ? `${formatWibDateTime(trip.actualDeparture)} WIB`
                      : 'Belum diisi'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Tiba aktual</dt>
                  <dd className="mt-0.5 font-medium">
                    {trip.actualArrival
                      ? `${formatWibDateTime(trip.actualArrival)} WIB`
                      : 'Belum diisi'}
                  </dd>
                </div>
                {trip.issueNotes ? (
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-muted-foreground">Kendala</dt>
                    <dd className="mt-0.5 whitespace-pre-wrap">{trip.issueNotes}</dd>
                  </div>
                ) : null}
              </dl>
            </CardContent>
          </Card>
        </section>
      ))}
    </div>
  );
}
