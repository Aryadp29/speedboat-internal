import type { Metadata } from 'next';

import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Clock,
  Info,
  LockKeyhole,
  Ship,
  Users,
  Wrench,
} from 'lucide-react';

import { SavedToast } from '@/components/shared/saved-toast';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DIRECTION_LABELS, formatRouteLabel } from '@/features/master-data/labels';
import { ExpenseList } from '@/features/expenses/components/expense-list';
import { listMaintenanceRecordsForVoyage } from '@/features/maintenance/queries';
import {
  cancelTripAction,
  returnTripAction,
  verifyTripAction,
} from '@/features/verification/actions';
import { TripCancellationPanel } from '@/features/verification/components/trip-cancellation-panel';
import { TripVerificationPanel } from '@/features/verification/components/trip-verification-panel';
import { canCancelTrip, canReturnTrip, canVerifyTrip } from '@/features/verification/rules';
import { assignVoyageAction } from '@/features/voyages/actions';
import {
  AssignmentBadge,
  CompletenessBadge,
  VerificationBadge,
} from '@/features/voyages/components/status-badges';
import { VoyageAssignmentForm } from '@/features/voyages/components/voyage-assignment-form';
import { TRIP_DIRECTION_LABELS, formatVoyageLabel } from '@/features/voyages/labels';
import { getVoyageById, listVoyageAssignmentOptions } from '@/features/voyages/queries';
import { hasVoyageOperationalData, summarizeVoyageCompleteness } from '@/features/voyages/rules';
import {
  formatDateOnly,
  formatDateOnlyFull,
  formatDateOnlyLong,
  formatWibDateTime,
} from '@/lib/date';
import { formatRupiah } from '@/lib/format';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Detail Pelayaran',
};

interface VoyageDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; trip?: string }>;
}

export default async function VoyageDetailPage({ params, searchParams }: VoyageDetailPageProps) {
  await requireRole('owner');
  const { id } = await params;
  const { saved, trip: savedTripId } = await searchParams;
  const [voyage, maintenanceRecords] = await Promise.all([
    getVoyageById(id),
    listMaintenanceRecordsForVoyage(id),
  ]);

  if (!voyage) {
    notFound();
  }

  const maintenanceByTripId = new Map<string, typeof maintenanceRecords>();

  for (const record of maintenanceRecords) {
    if (!record.sourceTripId) {
      continue;
    }

    const records = maintenanceByTripId.get(record.sourceTripId) ?? [];
    records.push(record);
    maintenanceByTripId.set(record.sourceTripId, records);
  }

  const locked = hasVoyageOperationalData(voyage.trips);
  const options = locked ? null : await listVoyageAssignmentOptions();
  const assigned = Boolean(voyage.vessel && voyage.driver && voyage.crew.length >= 2);
  const completeness = summarizeVoyageCompleteness(voyage.trips);
  const inactiveCrew = voyage.crew.filter((member) => !member.user.active);
  const activeCrewIds = voyage.crew
    .filter((member) => member.user.active)
    .map((member) => member.userId);
  const initialRecorderId =
    voyage.crew.find((member) => member.isRecorder && member.user.active)?.userId ?? '';

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
          <Link href={`/owner/voyages?date=${formatDateOnly(voyage.date)}`}>
            <ArrowLeft aria-hidden="true" />
            Kembali ke pelayaran
          </Link>
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            {formatVoyageLabel(voyage.voyageNumber)}
          </h1>
          <AssignmentBadge assigned={assigned} />
          <CompletenessBadge status={completeness} />
          {locked ? (
            <Badge variant="outline">
              <LockKeyhole aria-hidden="true" />
              Terkunci
            </Badge>
          ) : null}
        </div>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {formatDateOnlyFull(voyage.date)} · {voyage.trips.length} trip pulang-pergi
        </p>
      </div>

      <SavedToast key={`${saved ?? 'none'}-${savedTripId ?? 'none'}`} saved={saved} />

      <Card>
        <CardHeader>
          <CardTitle>Ringkasan penugasan</CardTitle>
          <CardDescription>Kapal, sopir, dan ABK yang bertanggung jawab.</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div className="flex gap-2">
              <Ship className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div>
                <dt className="text-xs text-muted-foreground">Kapal</dt>
                <dd className="mt-0.5 font-medium">{voyage.vessel?.name ?? 'Belum ditugaskan'}</dd>
              </div>
            </div>
            <div className="flex gap-2">
              <Users className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div>
                <dt className="text-xs text-muted-foreground">Sopir</dt>
                <dd className="mt-0.5 font-medium">{voyage.driver?.name ?? 'Belum ditugaskan'}</dd>
              </div>
            </div>
            <div className="flex gap-2 sm:col-span-2">
              <Users className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div>
                <dt className="text-xs text-muted-foreground">ABK</dt>
                <dd className="mt-0.5 font-medium">
                  {voyage.crew.length > 0
                    ? voyage.crew.map((member) => member.user.name).join(', ')
                    : 'Belum ditugaskan'}
                </dd>
                {voyage.crew.some((member) => member.isRecorder) ? (
                  <dd className="mt-1 text-xs text-muted-foreground">
                    Pencatat: {voyage.crew.find((member) => member.isRecorder)?.user.name ?? '-'}
                  </dd>
                ) : null}
              </div>
            </div>
          </dl>
        </CardContent>
      </Card>

      {locked ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LockKeyhole className="size-4 text-warning" aria-hidden="true" />
              Penugasan terkunci
            </CardTitle>
            <CardDescription>
              Trip pada pelayaran ini sudah memiliki data operasional atau verifikasi. Penugasan
              tidak dapat diubah agar riwayat tetap konsisten.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Atur penugasan</CardTitle>
            <CardDescription>
              Hanya kapal aktif dan akun aktif yang dapat dipilih. Penugasan dapat diubah sampai
              trip mulai diisi.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {inactiveCrew.length > 0 ? (
              <div className="flex gap-2 rounded-lg border border-warning/25 bg-warning/10 px-3 py-2.5 text-sm text-muted-foreground">
                <Info className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
                <span>
                  ABK nonaktif pada penugasan saat ini:{' '}
                  {inactiveCrew.map((member) => member.user.name).join(', ')}. Pilih ABK aktif
                  sebagai pengganti.
                </span>
              </div>
            ) : null}

            {options && options.vessels.length === 0 ? (
              <div className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
                Belum ada kapal aktif.{' '}
                <Link href="/owner/vessels" className="font-medium underline">
                  Kelola kapal
                </Link>
                .
              </div>
            ) : null}

            {options && options.drivers.length === 0 ? (
              <div className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
                Belum ada sopir aktif.{' '}
                <Link href="/owner/users" className="font-medium underline">
                  Kelola akun
                </Link>
                .
              </div>
            ) : null}

            {options && options.crewMembers.length < 2 ? (
              <div className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
                Dibutuhkan minimal dua ABK aktif.{' '}
                <Link href="/owner/users" className="font-medium underline">
                  Kelola akun
                </Link>
                .
              </div>
            ) : null}

            {options ? (
              <VoyageAssignmentForm
                action={assignVoyageAction}
                voyageId={voyage.id}
                vessels={options.vessels}
                drivers={options.drivers}
                crewMembers={options.crewMembers}
                initialVesselId={voyage.vessel?.id ?? ''}
                initialDriverId={voyage.driver?.id ?? ''}
                initialCrewIds={activeCrewIds}
                initialRecorderId={initialRecorderId}
              />
            ) : null}
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Trip pelayaran</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Pergi dan pulang ditampilkan terpisah. Pengisian dan verifikasi berlaku untuk tiap trip.
          </p>
        </div>

        <div className="space-y-4">
          {voyage.trips.map((trip) => {
            const canVerify = canVerifyTrip(trip);
            const canReturn = canReturnTrip(trip);
            const canCancel = canCancelTrip(trip);
            const reviewedAt = trip.verifiedAt ? `${formatWibDateTime(trip.verifiedAt)} WIB` : null;
            const cancelledAt = trip.cancelledAt
              ? `${formatWibDateTime(trip.cancelledAt)} WIB`
              : null;
            const tripMaintenance = maintenanceByTripId.get(trip.id) ?? [];

            return (
              <section
                key={trip.id}
                id={`trip-${trip.id}`}
                className="scroll-mt-24"
                aria-label={DIRECTION_LABELS[trip.schedule.direction]}
              >
                <Card>
                  <CardHeader>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <CardTitle className="flex items-center gap-2.5">
                          <span
                            className={`flex size-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset ${
                              trip.schedule.direction === 'berangkat'
                                ? 'bg-primary/10 text-primary ring-primary/15'
                                : 'bg-accent/10 text-accent ring-accent/20'
                            }`}
                            aria-hidden="true"
                          >
                            {trip.schedule.direction === 'berangkat' ? (
                              <ArrowUpRight className="size-4" />
                            ) : (
                              <ArrowDownLeft className="size-4" />
                            )}
                          </span>
                          <span>
                            {TRIP_DIRECTION_LABELS[trip.schedule.direction]}{' '}
                            <span className="font-normal text-muted-foreground">
                              · {formatRouteLabel(trip.schedule.route)}
                            </span>
                          </span>
                        </CardTitle>
                        <p className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="size-3" aria-hidden="true" />
                          Jadwal berangkat {trip.schedule.departureTime} WIB
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <CompletenessBadge status={trip.completenessStatus} />
                        <VerificationBadge status={trip.verificationStatus} />
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent>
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
                  <div>
                    <dt className="text-xs text-muted-foreground">Diisi sopir</dt>
                    <dd className="mt-0.5">
                      {trip.driverFilledBy?.name ?? 'Belum diisi'}
                      {trip.driverFilledAt
                        ? ` · ${formatWibDateTime(trip.driverFilledAt)} WIB`
                        : ''}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Diisi ABK</dt>
                    <dd className="mt-0.5">
                      {trip.crewFilledBy?.name ?? 'Belum diisi'}
                      {trip.crewFilledAt ? ` · ${formatWibDateTime(trip.crewFilledAt)} WIB` : ''}
                    </dd>
                  </div>
                  {trip.passengerCount !== null ? (
                    <div>
                      <dt className="text-xs text-muted-foreground">Penumpang</dt>
                      <dd className="mt-0.5 font-medium">{trip.passengerCount} orang</dd>
                    </div>
                  ) : null}
                  {trip.issueNotes ? (
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-muted-foreground">Kendala</dt>
                      <dd className="mt-0.5 whitespace-pre-wrap">{trip.issueNotes}</dd>
                    </div>
                  ) : null}
                </dl>

                {voyage.vessel && trip.issueNotes ? (
                  <div className="mt-4">
                    <Button asChild variant="outline" size="sm">
                      <Link
                        href={`/owner/maintenance/new?vesselId=${voyage.vessel.id}&sourceTripId=${trip.id}`}
                      >
                        <Wrench aria-hidden="true" />
                        Catat perawatan
                      </Link>
                    </Button>
                  </div>
                ) : null}

                {tripMaintenance.length > 0 ? (
                  <div className="mt-4 border-t pt-4">
                    <h4 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      Perawatan terkait
                    </h4>
                    <ul className="mt-2 space-y-2">
                      {tripMaintenance.map((record) => (
                        <li
                          key={record.id}
                          className="flex flex-col gap-1 text-sm sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div>
                            <p className="font-medium">{record.serviceType}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatDateOnlyLong(record.date)} — {formatRupiah(record.cost)}
                            </p>
                          </div>
                          <Button asChild variant="ghost" size="sm">
                            <Link href={`/owner/maintenance/${record.id}`}>Ubah</Link>
                          </Button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <div className="mt-4 border-t pt-4">
                  <h4 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Pengeluaran
                  </h4>
                  <div className="mt-2">
                    <ExpenseList tripId={trip.id} expenses={trip.expenses} />
                  </div>
                </div>

                <div className="mt-4 border-t pt-4">
                  <h4 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Verifikasi Owner
                  </h4>
                  <div className="mt-2">
                    <TripVerificationPanel
                      tripId={trip.id}
                      verificationStatus={trip.verificationStatus}
                      canVerify={canVerify}
                      canReturn={canReturn}
                      driverFilled={trip.driverFilledAt !== null}
                      crewFilled={trip.crewFilledAt !== null}
                      verificationNotes={trip.verificationNotes}
                      verifiedByName={trip.verifiedBy?.name ?? null}
                      verifiedAtLabel={reviewedAt}
                      verifyAction={verifyTripAction}
                      returnAction={returnTripAction}
                    />
                  </div>
                </div>

                <div className="mt-4 border-t pt-4">
                  <h4 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Pembatalan trip
                  </h4>
                  <div className="mt-2">
                    <TripCancellationPanel
                      tripId={trip.id}
                      verificationStatus={trip.verificationStatus}
                      canCancel={canCancel}
                      cancellationReason={trip.cancellationReason}
                      cancelledByName={trip.cancelledBy?.name ?? null}
                      cancelledAtLabel={cancelledAt}
                      cancelAction={cancelTripAction}
                    />
                  </div>
                </div>
                  </CardContent>
                </Card>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
