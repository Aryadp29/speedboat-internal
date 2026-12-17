import type { Metadata } from 'next';

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowDownLeft, ArrowLeft, ArrowUpRight, Clock, Info, LockKeyhole, Ship, Users } from 'lucide-react';

import { SavedBanner } from '@/components/shared/form-feedback';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DIRECTION_LABELS, formatRouteLabel } from '@/features/master-data/labels';
import {
  addOtherExpenseAction,
  saveCrewTripReportAction,
  voidOtherExpenseAction,
} from '@/features/expenses/actions';
import { CrewTripReportForm } from '@/features/expenses/components/crew-trip-report-form';
import { ExpenseList } from '@/features/expenses/components/expense-list';
import { OtherExpenseForm } from '@/features/expenses/components/other-expense-form';
import { getMaxUploadSizeMb } from '@/features/expenses/receipt-rules';
import { canEditCrewReport } from '@/features/expenses/rules';
import { CompletenessBadge, VerificationBadge } from '@/features/voyages/components/status-badges';
import { TRIP_DIRECTION_LABELS, formatVoyageLabel } from '@/features/voyages/labels';
import { getCrewVoyageById } from '@/features/voyages/queries';
import { formatDateOnlyFull, formatWibDateTime } from '@/lib/date';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Detail Pelayaran',
};

interface CrewVoyagePageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}

export default async function CrewVoyagePage({ params, searchParams }: CrewVoyagePageProps) {
  const user = await requireRole('abk');
  const { id } = await params;
  const { saved } = await searchParams;
  const voyage = await getCrewVoyageById(id, user.id);

  if (!voyage) {
    notFound();
  }

  const membership = voyage.crew.find((member) => member.userId === user.id);
  const isRecorder = membership?.isRecorder ?? false;
  const maxUploadMb = getMaxUploadSizeMb();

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
          <Badge variant={isRecorder ? 'success' : 'outline'}>
            {isRecorder ? 'Anda pencatat' : 'ABK'}
          </Badge>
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
        {isRecorder
          ? 'Anda ditunjuk sebagai pencatat pelayaran ini. Isi penumpang, BBM, pengeluaran, dan foto nota untuk setiap trip.'
          : 'Anda dapat melihat detail pelayaran dan pengeluaran. Hanya ABK pencatat yang dapat mengisi data penumpang, BBM, dan pengeluaran.'}
      </div>

      {voyage.trips.map((trip) => {
        const canEdit = canEditCrewReport(trip.verificationStatus);
        const fuelExpense = trip.expenses.find((expense) => expense.type === 'bbm');
        const fuelReceiptHref = fuelExpense?.receiptPhotoPath
          ? `/api/receipts/${fuelExpense.id}`
          : null;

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
              <CardContent className="space-y-5">
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="size-3" aria-hidden="true" />
                  Jadwal berangkat {trip.schedule.departureTime} WIB
                </p>

                {trip.verificationStatus === 'dikembalikan' ? (
                  <div className="flex gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-muted-foreground">
                    <Info className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
                    <span>
                      Dikembalikan Owner
                      {trip.verificationNotes ? `: ${trip.verificationNotes}` : '.'} Perbaiki data
                      lalu simpan kembali.
                    </span>
                  </div>
                ) : null}

                {trip.verificationStatus === 'dibatalkan' ? (
                  <div className="flex gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-muted-foreground">
                    <Info className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
                    <span>
                      Trip dibatalkan Owner
                      {trip.cancellationReason ? `: ${trip.cancellationReason}` : '.'} Trip ini
                      tidak beroperasi dan datanya tidak dapat diubah.
                    </span>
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

                {isRecorder && canEdit ? (
                  <div className="space-y-5 border-t pt-5">
                    <div>
                      <h3 className="text-sm font-semibold">Laporan ABK</h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        Isi jumlah penumpang dan BBM. Foto nota BBM wajib saat pencatatan pertama.
                      </p>
                    </div>

                    <CrewTripReportForm
                      action={saveCrewTripReportAction}
                      tripId={trip.id}
                      passengerCount={trip.passengerCount}
                      fuelLiters={fuelExpense?.liters ? Number(fuelExpense.liters) : null}
                      fuelAmount={fuelExpense?.amount ?? null}
                      receiptHref={fuelReceiptHref}
                      maxUploadMb={maxUploadMb}
                    />

                    <div className="border-t pt-5">
                      <h3 className="text-sm font-semibold">Pengeluaran</h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        Catat pengeluaran lain beserta foto notanya. Pengeluaran yang salah dapat
                        dibatalkan tanpa menghapus riwayat.
                      </p>
                      <div className="mt-3">
                        <ExpenseList
                          tripId={trip.id}
                          expenses={trip.expenses}
                          canVoid
                          voidAction={voidOtherExpenseAction}
                        />
                      </div>
                    </div>

                    <div className="border-t pt-5">
                      <h3 className="text-sm font-semibold">Tambah pengeluaran lain</h3>
                      <div className="mt-3">
                        <OtherExpenseForm
                          action={addOtherExpenseAction}
                          tripId={trip.id}
                          maxUploadMb={maxUploadMb}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 border-t pt-5">
                    {trip.verificationStatus === 'terverifikasi' ||
                    trip.verificationStatus === 'dibatalkan' ? (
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
                            ? 'Trip sudah dibatalkan dan datanya tidak dapat diubah.'
                            : 'Data trip sudah terverifikasi dan tidak dapat diubah.'}
                        </span>
                      </div>
                    ) : !isRecorder ? (
                      <div className="flex gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
                        <Info
                          className="mt-0.5 size-3.5 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span>
                          Hanya ABK pencatat yang dapat mengisi data penumpang, BBM, dan pengeluaran
                          pada trip ini.
                        </span>
                      </div>
                    ) : null}

                    <div>
                      <h3 className="text-sm font-semibold">Data ABK</h3>
                      <p className="mt-1 text-sm">
                        Penumpang:{' '}
                        <span className="font-medium">
                          {trip.passengerCount !== null
                            ? `${trip.passengerCount} orang`
                            : 'Belum diisi'}
                        </span>
                      </p>
                      {trip.crewFilledBy ? (
                        <p className="mt-1 text-xs text-muted-foreground">
                          Diisi {trip.crewFilledBy.name}
                          {trip.crewFilledAt
                            ? ` · ${formatWibDateTime(trip.crewFilledAt)} WIB`
                            : ''}
                        </p>
                      ) : null}
                    </div>

                    <ExpenseList tripId={trip.id} expenses={trip.expenses} />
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
