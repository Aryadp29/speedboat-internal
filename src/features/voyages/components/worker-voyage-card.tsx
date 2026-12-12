import type {
  CompletenessStatus,
  Direction,
  ExpenseType,
  VerificationStatus,
} from '@prisma/client';
import Link from 'next/link';
import { ArrowRight, Clock, Ship, Users } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { DIRECTION_LABELS, formatRouteLabel } from '@/features/master-data/labels';
import { formatWibTime } from '@/lib/date';
import { formatDecimal, formatRupiah } from '@/lib/format';

import {
  getWorkerTripState,
  summarizeWorkerExpenses,
  workerPartnerLabel,
  type WorkerRole,
  type WorkerTripState,
} from '../dashboard';
import { formatVoyageLabel } from '../labels';
import { summarizeVoyageCompleteness } from '../rules';
import { CompletenessBadge } from './status-badges';

interface WorkerTrip {
  id: string;
  schedule: {
    direction: Direction;
    departureTime: string;
    route: {
      origin: string;
      destination: string;
      fare: number | null;
    };
  };
  actualDeparture: Date | null;
  actualArrival: Date | null;
  passengerCount: number | null;
  driverFilledAt: Date | null;
  crewFilledAt: Date | null;
  verificationStatus: VerificationStatus;
  verificationNotes: string | null;
  cancellationReason: string | null;
  cancelledAt: Date | null;
  cancelledBy: {
    name: string;
  } | null;
  completenessStatus: CompletenessStatus;
  expenses: Array<{
    type: ExpenseType;
    amount: number;
    liters: unknown;
  }>;
}

interface WorkerVoyage {
  id: string;
  voyageNumber: number;
  vessel: {
    name: string;
  } | null;
  crew: Array<{
    userId: string;
    isRecorder: boolean;
  }>;
  trips: WorkerTrip[];
}

interface WorkerVoyageCardProps {
  voyage: WorkerVoyage;
  role: WorkerRole;
  userId: string;
  href: string;
}

function actionLabel(state: WorkerTripState, canEdit: boolean): string {
  switch (state) {
    case 'needs-input':
      return canEdit ? 'Isi laporan' : 'Lihat detail';
    case 'returned':
      return canEdit ? 'Perbaiki laporan' : 'Lihat catatan';
    case 'verified':
    case 'cancelled':
      return 'Lihat detail';
    default:
      return 'Lihat laporan';
  }
}

function StateBadge({ state, partner }: { state: WorkerTripState; partner: string }) {
  switch (state) {
    case 'needs-input':
      return <Badge variant="warning">Perlu diisi</Badge>;
    case 'waiting-partner':
      return <Badge variant="outline">Menunggu {partner}</Badge>;
    case 'ready':
      return <Badge variant="warning">Siap diverifikasi</Badge>;
    case 'verified':
      return <Badge variant="success">Terverifikasi</Badge>;
    case 'returned':
      return <Badge variant="destructive">Dikembalikan</Badge>;
    case 'cancelled':
      return <Badge variant="destructive">Dibatalkan</Badge>;
  }
}

export function WorkerVoyageCard({ voyage, role, userId, href }: WorkerVoyageCardProps) {
  const membership = voyage.crew.find((member) => member.userId === userId);
  const canEdit = role === 'sopir' || membership?.isRecorder === true;
  const partner = workerPartnerLabel(role);
  const completeness = summarizeVoyageCompleteness(voyage.trips);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold">{formatVoyageLabel(voyage.voyageNumber)}</p>
          <CompletenessBadge status={completeness} />
          {role === 'abk' ? (
            <Badge variant={membership?.isRecorder ? 'success' : 'outline'}>
              {membership?.isRecorder ? 'Pencatat' : 'ABK'}
            </Badge>
          ) : null}
        </div>
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          <Ship className="size-4 shrink-0" aria-hidden="true" />
          {voyage.vessel?.name ?? 'Kapal belum ditugaskan'}
          <span className="mx-1">·</span>
          <Users className="size-3.5 shrink-0" aria-hidden="true" />
          {voyage.crew.length} ABK
        </p>
      </CardHeader>

      <CardContent className="space-y-3">
        {voyage.trips.map((trip) => {
          const state = getWorkerTripState(trip, role);
          const expenses = summarizeWorkerExpenses(trip.expenses);
          const editable = canEdit && state !== 'verified' && state !== 'cancelled';
          const showCrewData = role === 'abk';

          return (
            <section
              key={trip.id}
              className="rounded-lg border p-3"
              aria-label={DIRECTION_LABELS[trip.schedule.direction]}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">{DIRECTION_LABELS[trip.schedule.direction]}</Badge>
                    <StateBadge state={state} partner={partner} />
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatRouteLabel(trip.schedule.route)}
                  </p>
                </div>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="size-3" aria-hidden="true" />
                  Jadwal {trip.schedule.departureTime} WIB
                </span>
              </div>

              <dl
                className={`mt-3 grid grid-cols-2 gap-2 text-xs ${showCrewData ? 'sm:grid-cols-4' : ''}`}
              >
                <div>
                  <dt className="text-muted-foreground">Berangkat aktual</dt>
                  <dd className="mt-0.5 font-medium">
                    {trip.actualDeparture ? `${formatWibTime(trip.actualDeparture)} WIB` : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Tiba aktual</dt>
                  <dd className="mt-0.5 font-medium">
                    {trip.actualArrival ? `${formatWibTime(trip.actualArrival)} WIB` : '—'}
                  </dd>
                </div>
                {showCrewData ? (
                  <>
                    <div>
                      <dt className="text-muted-foreground">Penumpang</dt>
                      <dd className="mt-0.5 font-medium">
                        {trip.passengerCount === null ? '—' : `${trip.passengerCount} orang`}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">BBM</dt>
                      <dd className="mt-0.5 font-medium">
                        {expenses.fuelLiters > 0 ? `${formatDecimal(expenses.fuelLiters)} L` : '—'}
                        {expenses.fuelCost > 0 ? ` · ${formatRupiah(expenses.fuelCost)}` : ''}
                      </dd>
                    </div>
                  </>
                ) : null}
              </dl>

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <Badge variant={trip.driverFilledAt ? 'success' : 'outline'}>
                  Sopir: {trip.driverFilledAt ? 'sudah' : 'belum'}
                </Badge>
                <Badge variant={trip.crewFilledAt ? 'success' : 'outline'}>
                  ABK: {trip.crewFilledAt ? 'sudah' : 'belum'}
                </Badge>
                {showCrewData ? (
                  <span className="text-xs text-muted-foreground">
                    Total biaya {formatRupiah(expenses.totalCost)}
                  </span>
                ) : null}
              </div>

              {state === 'returned' && trip.verificationNotes ? (
                <p className="mt-2 rounded-md bg-destructive/10 px-2.5 py-2 text-xs leading-relaxed text-destructive">
                  <span className="font-medium">Catatan Owner: </span>
                  {trip.verificationNotes}
                </p>
              ) : null}

              {state === 'cancelled' ? (
                <p className="mt-2 rounded-md bg-destructive/10 px-2.5 py-2 text-xs leading-relaxed text-destructive">
                  <span className="font-medium">Trip dibatalkan: </span>
                  {trip.cancellationReason ?? 'Tidak beroperasi.'}
                  {trip.cancelledBy ? ` · ${trip.cancelledBy.name}` : ''}
                </p>
              ) : null}

              <Button
                asChild
                variant={state === 'needs-input' ? 'default' : 'outline'}
                className="mt-3 h-10 w-full sm:w-auto"
              >
                <Link href={href}>
                  {actionLabel(state, editable || state === 'verified')}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </section>
          );
        })}
      </CardContent>
    </Card>
  );
}
