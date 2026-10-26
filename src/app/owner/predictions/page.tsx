import type { Metadata } from 'next';

import Link from 'next/link';
import {
  ArrowRight,
  BrainCircuit,
  CalendarDays,
  FileText,
  Info,
  Ship,
  TriangleAlert,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { DIRECTION_LABELS, formatRouteLabel } from '@/features/master-data/labels';
import {
  PredictionAccuracyStats,
  PredictionDetailStats,
  PredictionKpiCards,
} from '@/features/predictions/components/prediction-summary';
import {
  PREDICTION_ACCURACY_WINDOW_DAYS,
  PREDICTION_HISTORY_DAYS,
} from '@/features/predictions/rules';
import { getOwnerPredictionView } from '@/features/predictions/service';
import { PREDICTION_RECENCY_HALF_LIFE_DAYS } from '@/features/predictions/model';
import { formatVoyageLabel } from '@/features/voyages/labels';
import { formatDateOnly, formatDateOnlyLong, getWibDateOnly } from '@/lib/date';
import { formatDecimal, formatPercent, formatRupiah } from '@/lib/format';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Prediksi',
};

export default async function PredictionsPage() {
  await requireRole('owner');
  const today = getWibDateOnly();
  const view = await getOwnerPredictionView(today);
  const hasForecast = view.hasHistory && view.schedules.length > 0;
  const recentAccuracyRows = view.accuracy.rows.slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium text-primary">Operasional</p>
            <Badge variant="secondary">Fase 9 — Prediksi</Badge>
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">Prediksi</h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Perkiraan penumpang dan BBM tujuh hari ke depan dari pola trip terverifikasi. Angka
            membantu perencanaan kapal, bukan jaminan permintaan.
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Periode {formatDateOnlyLong(view.horizon.from)} — {formatDateOnlyLong(view.horizon.to)}{' '}
            WIB
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild className="h-10">
            <Link href="/owner/voyages">
              <CalendarDays aria-hidden="true" />
              Buka pelayaran
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-10">
            <Link href="/owner/reports">
              <FileText aria-hidden="true" />
              Lihat laporan
            </Link>
          </Button>
        </div>
      </div>

      {!view.hasHistory ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 px-4 py-12 text-center">
            <div className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
              <BrainCircuit className="size-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-medium">Belum ada data historis terverifikasi</p>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                Model membutuhkan setidaknya satu trip terverifikasi. Selesaikan laporan dan
                verifikasi data agar prediksi dapat dibuat.
              </p>
            </div>
            <Button asChild variant="outline" className="h-10">
              <Link href="/owner/verifications">
                Buka antrean verifikasi
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {view.hasHistory && view.schedules.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 px-4 py-12 text-center">
            <div className="flex size-11 items-center justify-center rounded-full bg-warning/15 text-warning">
              <Ship className="size-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-medium">Belum ada jadwal aktif</p>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                Prediksi disusun per jadwal. Tambahkan jadwal voyage terlebih dahulu.
              </p>
            </div>
            <Button asChild variant="outline" className="h-10">
              <Link href="/owner/schedules">Kelola jadwal</Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {hasForecast ? (
        <>
          <PredictionKpiCards summary={view.summary} />
          <PredictionDetailStats summary={view.summary} />

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <p>
              Model memakai {formatDecimal(view.historyObservationCount)} trip terverifikasi dalam{' '}
              {PREDICTION_HISTORY_DAYS} hari terakhir.
            </p>
            <p>Diperbarui saat halaman ini dibuka</p>
          </div>

          {view.summary.tripsWithoutFare > 0 ? (
            <div className="flex gap-2 rounded-lg border border-warning/30 bg-warning/10 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
              <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
              <p>
                {view.summary.tripsWithoutFare} trip belum memiliki tarif rute. Estimasi pendapatan
                hanya menghitung trip yang tarifnya tersedia.
              </p>
            </div>
          ) : null}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="size-4 text-primary" aria-hidden="true" />
                Rencana tujuh hari
              </CardTitle>
              <CardDescription>
                Prediksi per jadwal. Okupansi memakai kapal yang sudah ditugaskan pada pelayaran
                tanggal tersebut.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-2 text-xs text-muted-foreground lg:hidden">
                Geser tabel ke samping untuk melihat kolom lainnya.
              </p>
              <div className="overflow-x-auto" data-testid="prediction-table">
                <Table className="min-w-[920px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Voyage / tanggal</TableHead>
                      <TableHead className="text-right">Penumpang</TableHead>
                      <TableHead className="text-right">BBM</TableHead>
                      <TableHead className="text-right">Estimasi pendapatan</TableHead>
                      <TableHead className="text-right">Okupansi</TableHead>
                      <TableHead>Jadwal dan rute</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {view.rows.map((row) => {
                      const overCapacity =
                        row.capacity !== null && row.value.passengerCount > row.capacity;
                      const occupancyPercent =
                        row.capacity !== null && row.capacity > 0
                          ? (row.value.passengerCount / row.capacity) * 100
                          : null;

                      return (
                        <TableRow
                          key={`${formatDateOnly(row.date)}|${row.schedule.id}`}
                          className={overCapacity ? 'bg-destructive/5' : undefined}
                        >
                          <TableCell className="whitespace-nowrap">
                            <div className="font-medium">
                              {formatVoyageLabel(row.schedule.voyageNumber)}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {formatDateOnlyLong(row.date)}
                            </p>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="font-medium tabular-nums">
                              {formatDecimal(row.value.passengerCount)}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {formatDecimal(row.value.passengerSampleCount)} data
                            </p>
                            {overCapacity ? (
                              <Badge variant="destructive" className="mt-1">
                                Melebihi kapasitas
                              </Badge>
                            ) : null}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {row.value.fuelLiters === null
                              ? '—'
                              : `${formatDecimal(row.value.fuelLiters)} L`}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {row.estimatedRevenue === null
                              ? '—'
                              : formatRupiah(row.estimatedRevenue)}
                          </TableCell>
                          <TableCell className="text-right">
                            {occupancyPercent === null ? (
                              <span className="text-xs text-muted-foreground">
                                Kapal belum ditugaskan
                              </span>
                            ) : (
                              <>
                                <div className="font-medium tabular-nums">
                                  {formatPercent(occupancyPercent)}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  {formatDecimal(row.value.passengerCount)}/
                                  {formatDecimal(row.capacity ?? 0)}
                                  {row.vesselName ? ` · ${row.vesselName}` : ''}
                                </p>
                              </>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap items-center gap-1.5 whitespace-nowrap">
                              <span>{row.schedule.departureTime} WIB</span>
                              <Badge
                                variant={
                                  row.schedule.direction === 'berangkat' ? 'secondary' : 'outline'
                                }
                              >
                                {DIRECTION_LABELS[row.schedule.direction]}
                              </Badge>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {formatRouteLabel(row.schedule.route)}
                            </p>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="prediction-accuracy">
            <CardHeader>
              <CardTitle>Akurasi prediksi</CardTitle>
              <CardDescription>
                Prediksi yang sudah lewat dibandingkan dengan jumlah penumpang aktual dari trip
                terverifikasi. Jendela {PREDICTION_ACCURACY_WINDOW_DAYS} hari terakhir.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {view.accuracy.comparedCount === 0 ? (
                <div className="rounded-lg border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
                  Belum ada prediksi lampau yang bisa dibandingkan. Buka halaman ini secara berkala
                  agar prediksi harian tersimpan sebelum tanggal operasionalnya tiba.
                </div>
              ) : (
                <>
                  <PredictionAccuracyStats accuracy={view.accuracy} />

                  <p className="text-xs text-muted-foreground lg:hidden">
                    Geser tabel ke samping untuk melihat prediksi, aktual, dan selisih.
                  </p>

                  <div className="overflow-x-auto" data-testid="prediction-accuracy-table">
                    <Table className="min-w-[840px]">
                      <TableHeader>
                        <TableRow>
                          <TableHead>Tanggal</TableHead>
                          <TableHead>Jadwal</TableHead>
                          <TableHead>Rute</TableHead>
                          <TableHead className="text-right">Prediksi</TableHead>
                          <TableHead className="text-right">Aktual</TableHead>
                          <TableHead className="text-right">Selisih</TableHead>
                          <TableHead className="text-right">Galat</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {recentAccuracyRows.map((row) => (
                          <TableRow key={`${formatDateOnly(row.targetDate)}|${row.scheduleId}`}>
                            <TableCell className="whitespace-nowrap">
                              {formatDateOnlyLong(row.targetDate)}
                            </TableCell>
                            <TableCell>
                              <div className="font-medium">
                                {formatVoyageLabel(row.schedule.voyageNumber)} ·{' '}
                                {row.schedule.departureTime} WIB
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {DIRECTION_LABELS[row.schedule.direction]}
                              </p>
                            </TableCell>
                            <TableCell className="whitespace-nowrap">
                              {formatRouteLabel(row.schedule.route)}
                            </TableCell>
                            <TableCell className="text-right tabular-nums">
                              {formatDecimal(row.predictedPassengers)}
                            </TableCell>
                            <TableCell className="text-right tabular-nums">
                              {formatDecimal(row.actualPassengers)}
                            </TableCell>
                            <TableCell className="text-right tabular-nums">
                              {formatDecimal(row.absoluteError)}
                            </TableCell>
                            <TableCell className="text-right tabular-nums">
                              {row.percentageError === null
                                ? '—'
                                : formatPercent(row.percentageError)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {view.accuracy.rows.length > recentAccuracyRows.length ? (
                    <p className="text-xs text-muted-foreground">
                      Menampilkan {recentAccuracyRows.length} dari {view.accuracy.rows.length}{' '}
                      perbandingan terbaru.
                    </p>
                  ) : null}
                </>
              )}
            </CardContent>
          </Card>
        </>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BrainCircuit className="size-4 text-primary" aria-hidden="true" />
            Cara kerja prediksi
          </CardTitle>
          <CardDescription>
            {view.methodLabel}. Model sederhana yang dapat dijelaskan dan diuji, tanpa library
            machine learning.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
            <li className="flex gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
              <span>
                Rata-rata tertimbang penumpang dan BBM untuk jadwal yang sama pada hari dalam minggu
                yang sama.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
              <span>
                Data terbaru lebih berpengaruh. Bobot berkurang setengah setiap{' '}
                {PREDICTION_RECENCY_HALF_LIFE_DAYS} hari.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
              <span>
                Bila data untuk satu jadwal belum cukup, model memakai rata-rata jadwal, hari, lalu
                seluruh riwayat sebagai cadangan.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
              <span>
                Hanya trip terverifikasi dalam {PREDICTION_HISTORY_DAYS} hari terakhir yang dipakai.
                Prediksi disimpan untuk dibandingkan dengan aktual.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
              <span>
                Belum memperhitungkan hari libur, cuaca, atau lonjakan permintaan khusus. Gunakan
                sebagai dasar awal, bukan satu-satunya pertimbangan.
              </span>
            </li>
          </ul>

          <div className="flex gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <p>
              Pendapatan adalah estimasi dari tarif rute saat ini. Prediksi BBM kosong bila belum
              ada riwayat BBM pada jadwal terkait. Angka prediksi tidak mengunci penugasan dan tidak
              mengubah laporan resmi.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
