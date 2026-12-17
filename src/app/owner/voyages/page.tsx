import type { Metadata } from 'next';

import Link from 'next/link';
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  LockKeyhole,
  Ship,
  Users,
} from 'lucide-react';

import { SavedBanner } from '@/components/shared/form-feedback';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { formatRouteLabel } from '@/features/master-data/labels';
import {
  AssignmentBadge,
  CompletenessBadge,
  VerificationBadge,
} from '@/features/voyages/components/status-badges';
import { ensureVoyagesForDate } from '@/features/voyages/generation';
import { TRIP_DIRECTION_LABELS, formatVoyageLabel } from '@/features/voyages/labels';
import { listVoyagesByDate } from '@/features/voyages/queries';
import {
  hasVoyageOperationalData,
  parseVoyageDateParam,
  summarizeVoyageCompleteness,
} from '@/features/voyages/rules';
import {
  addDays,
  formatDateOnly,
  formatDateOnlyFull,
  formatWibTime,
  getWibDateOnly,
} from '@/lib/date';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Pelayaran',
};

interface VoyagesPageProps {
  searchParams: Promise<{ date?: string; saved?: string }>;
}

export default async function VoyagesPage({ searchParams }: VoyagesPageProps) {
  await requireRole('owner');
  const { date: dateParam, saved } = await searchParams;
  const today = getWibDateOnly();
  const date = parseVoyageDateParam(dateParam, today);
  const isToday = formatDateOnly(date) === formatDateOnly(today);
  const isPast = date.getTime() < today.getTime();

  if (!isPast) {
    await ensureVoyagesForDate(date);
  }

  const voyages = await listVoyagesByDate(date);
  const previousDate = addDays(date, -1);
  const nextDate = addDays(date, 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium text-primary">Operasional</p>
            <Badge variant="secondary">Fase 7 — Operasional</Badge>
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">Pelayaran</h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Dua pelayaran pulang-pergi dibuat otomatis dari jadwal aktif. Tetapkan kapal, sopir, dan
            ABK sebelum trip diisi.
          </p>
        </div>
      </div>

      <SavedBanner saved={saved} />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarDays className="size-4 text-primary" aria-hidden="true" />
            Tanggal pelayaran
          </CardTitle>
          <CardDescription>{formatDateOnlyFull(date)}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <Button asChild variant="outline" size="icon-lg" aria-label="Hari sebelumnya">
                <Link href={`/owner/voyages?date=${formatDateOnly(previousDate)}`}>
                  <ChevronLeft aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="icon-lg" aria-label="Hari berikutnya">
                <Link href={`/owner/voyages?date=${formatDateOnly(nextDate)}`}>
                  <ChevronRight aria-hidden="true" />
                </Link>
              </Button>
            </div>

            <form action="/owner/voyages" className="flex flex-1 flex-col gap-2 sm:flex-row">
              <Input
                type="date"
                name="date"
                defaultValue={formatDateOnly(date)}
                aria-label="Pilih tanggal pelayaran"
                className="h-10 flex-1 sm:max-w-56"
              />
              <div className="flex gap-2">
                <Button type="submit" variant="secondary" className="h-10">
                  Tampilkan
                </Button>
                {!isToday ? (
                  <Button asChild variant="ghost" className="h-10">
                    <Link href="/owner/voyages">Hari ini</Link>
                  </Button>
                ) : null}
              </div>
            </form>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="outline">{voyages.length} pelayaran</Badge>
            {isToday ? <Badge variant="success">Hari ini</Badge> : null}
            {isPast ? <Badge variant="secondary">Tanggal lampau</Badge> : null}
            {!isPast ? <Badge variant="secondary">Pembuatan otomatis aktif</Badge> : null}
          </div>
        </CardContent>
      </Card>

      {voyages.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Belum ada pelayaran</CardTitle>
            <CardDescription>
              {isPast
                ? 'Tidak ada pelayaran tersimpan pada tanggal ini.'
                : 'Pelayaran dibuat dari jadwal master. Pastikan jadwal sudah tersedia.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href="/owner/schedules">Periksa jadwal</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {voyages.map((voyage) => {
            const assigned = Boolean(voyage.vessel && voyage.driver && voyage.crew.length >= 2);
            const locked = hasVoyageOperationalData(voyage.trips);
            const completeness = summarizeVoyageCompleteness(voyage.trips);
            const recorder = voyage.crew.find((member) => member.isRecorder);

            return (
              <Card key={voyage.id}>
                <CardHeader className="gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle>{formatVoyageLabel(voyage.voyageNumber)}</CardTitle>
                    <AssignmentBadge assigned={assigned} />
                    <CompletenessBadge status={completeness} />
                    {locked ? (
                      <Badge variant="outline">
                        <LockKeyhole aria-hidden="true" />
                        Terkunci
                      </Badge>
                    ) : null}
                  </div>
                  <CardDescription>Paket pulang-pergi · {voyage.trips.length} trip</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <dl className="grid gap-4 text-sm sm:grid-cols-2 xl:grid-cols-4">
                    <div className="flex gap-2">
                      <Ship
                        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="text-xs text-muted-foreground">Kapal</dt>
                        <dd className="mt-0.5 font-medium">
                          {voyage.vessel?.name ?? 'Belum ditugaskan'}
                        </dd>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Users
                        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="text-xs text-muted-foreground">Sopir</dt>
                        <dd className="mt-0.5 font-medium">
                          {voyage.driver?.name ?? 'Belum ditugaskan'}
                        </dd>
                      </div>
                    </div>
                    <div className="flex gap-2 sm:col-span-2">
                      <Users
                        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <dt className="text-xs text-muted-foreground">ABK</dt>
                        <dd className="mt-0.5 font-medium">
                          {voyage.crew.length > 0
                            ? voyage.crew.map((member) => member.user.name).join(', ')
                            : 'Belum ditugaskan'}
                        </dd>
                        {recorder ? (
                          <dd className="mt-1 text-xs text-muted-foreground">
                            Pencatat: {recorder.user.name}
                          </dd>
                        ) : null}
                      </div>
                    </div>
                  </dl>

                  <div className="divide-y rounded-lg border">
                    {voyage.trips.map((trip) => (
                      <div
                        key={trip.id}
                        className="flex flex-col gap-2 px-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                            <span>{TRIP_DIRECTION_LABELS[trip.schedule.direction]}</span>
                            <span className="font-normal text-muted-foreground">
                              {formatRouteLabel(trip.schedule.route)}
                            </span>
                          </p>
                          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="size-3" aria-hidden="true" />
                              Jadwal {trip.schedule.departureTime} WIB
                            </span>
                            {trip.actualDeparture ? (
                              <span>Berangkat {formatWibTime(trip.actualDeparture)} WIB</span>
                            ) : null}
                            {trip.actualArrival ? (
                              <span>Tiba {formatWibTime(trip.actualArrival)} WIB</span>
                            ) : null}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <CompletenessBadge status={trip.completenessStatus} />
                          <VerificationBadge status={trip.verificationStatus} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {locked ? (
                    <div className="flex gap-2 rounded-lg border border-warning/25 bg-warning/10 px-3 py-2.5 text-sm text-muted-foreground">
                      <Info className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
                      <span>
                        Penugasan dikunci karena trip sudah memiliki data operasional atau
                        verifikasi.
                      </span>
                    </div>
                  ) : null}

                  <div className="flex justify-end">
                    <Button asChild className="h-10">
                      <Link href={`/owner/voyages/${voyage.id}`}>
                        {locked ? 'Lihat detail' : 'Atur penugasan'}
                        <ArrowRight aria-hidden="true" />
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
