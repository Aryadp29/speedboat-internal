import type { Metadata } from 'next';

import Link from 'next/link';
import { CalendarDays, FileText, Info, Ship, TriangleAlert } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { CostBreakdownChart, FinanceTrendChart } from '@/features/reports/components/report-charts';
import { ReportDetailStats, ReportKpiCards } from '@/features/reports/components/report-summary';
import { listReportVessels } from '@/features/reports/queries';
import {
  getCurrentMonthRange,
  getDefaultReportRange,
  getPreviousMonthRange,
} from '@/features/reports/rules';
import { reportFilterSchema } from '@/features/reports/schemas';
import { getOwnerReport } from '@/features/reports/service';
import { formatVoyageLabel } from '@/features/voyages/labels';
import { formatDateOnly, formatDateOnlyLong, getWibDateOnly, parseDateOnly } from '@/lib/date';
import { formatDecimal, formatPercent, formatRupiah } from '@/lib/format';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Laporan',
};

interface ReportsPageProps {
  searchParams: Promise<{ from?: string; to?: string; vesselId?: string }>;
}

function isSameRange(left: { from: Date; to: Date }, right: { from: Date; to: Date }): boolean {
  return (
    formatDateOnly(left.from) === formatDateOnly(right.from) &&
    formatDateOnly(left.to) === formatDateOnly(right.to)
  );
}

export default async function ReportsPage({ searchParams }: ReportsPageProps) {
  await requireRole('owner');
  const params = await searchParams;
  const parsedFilters = reportFilterSchema.safeParse(params);
  const filters = parsedFilters.success ? parsedFilters.data : {};
  const today = getWibDateOnly();
  const defaultRange = getDefaultReportRange(today, 30);
  const from = filters.from ? parseDateOnly(filters.from) : defaultRange.from;
  const to = filters.to ? parseDateOnly(filters.to) : defaultRange.to;
  const invalidRange = from.getTime() > to.getTime();
  const selectedVesselId = filters.vesselId;

  const [vessels, ownerReport] = await Promise.all([
    listReportVessels(),
    invalidRange
      ? Promise.resolve(null)
      : getOwnerReport({
          from,
          to,
          vesselId: selectedVesselId,
        }),
  ]);

  const report = ownerReport?.report ?? null;
  const hasData = Boolean(
    report && (report.summary.verifiedTripCount > 0 || report.summary.maintenanceCost > 0),
  );
  const selectedVessel = vessels.find((vessel) => vessel.id === selectedVesselId);
  const presetRanges = [
    { label: '7 hari', range: getDefaultReportRange(today, 7) },
    { label: '30 hari', range: defaultRange },
    { label: 'Bulan ini', range: getCurrentMonthRange(today) },
    { label: 'Bulan lalu', range: getPreviousMonthRange(today) },
  ];

  function reportHref(range: { from: Date; to: Date }): string {
    const query = new URLSearchParams({
      from: formatDateOnly(range.from),
      to: formatDateOnly(range.to),
    });

    if (selectedVesselId) {
      query.set('vesselId', selectedVesselId);
    }

    return `/owner/reports?${query.toString()}`;
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium text-primary">Operasional</p>
          <Badge variant="secondary">Fase 8 — Laporan</Badge>
        </div>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">Laporan</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Ringkasan pendapatan, biaya, dan penumpang dari trip yang sudah diverifikasi. Pilih
          periode dan kapal untuk membandingkan hasil operasional.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarDays className="size-4 text-primary" aria-hidden="true" />
            Filter laporan
          </CardTitle>
          <CardDescription>
            Periode inklusif berdasarkan tanggal pelayaran. Preset memakai tanggal WIB hari ini.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form action="/owner/reports" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="report-from">Dari tanggal</Label>
              <Input
                id="report-from"
                name="from"
                type="date"
                defaultValue={formatDateOnly(from)}
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="report-to">Sampai tanggal</Label>
              <Input
                id="report-to"
                name="to"
                type="date"
                defaultValue={formatDateOnly(to)}
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="report-vessel">Kapal</Label>
              <NativeSelect
                id="report-vessel"
                name="vesselId"
                defaultValue={selectedVesselId ?? ''}
                className="h-10"
              >
                <option value="">Semua kapal</option>
                {vessels.map((vessel) => (
                  <option key={vessel.id} value={vessel.id}>
                    {vessel.name}
                    {vessel.status === 'perawatan' ? ' (perawatan)' : ''}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="flex items-end gap-2">
              <Button type="submit" variant="secondary" className="h-10 flex-1">
                Terapkan
              </Button>
              <Button asChild variant="ghost" className="h-10">
                <Link href="/owner/reports">Reset</Link>
              </Button>
            </div>
          </form>

          <div className="flex flex-wrap gap-2">
            {presetRanges.map((preset) => {
              const active = !invalidRange && isSameRange({ from, to }, preset.range);

              return (
                <Button
                  key={preset.label}
                  asChild
                  variant={active ? 'secondary' : 'outline'}
                  size="sm"
                >
                  <Link href={reportHref(preset.range)} aria-current={active ? 'page' : undefined}>
                    {preset.label}
                  </Link>
                </Button>
              );
            })}
          </div>

          {invalidRange ? (
            <p role="alert" className="text-sm text-destructive">
              Tanggal awal harus sama dengan atau sebelum tanggal akhir.
            </p>
          ) : null}
        </CardContent>
      </Card>

      {!report ? null : (
        <>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-medium">
                {formatDateOnlyLong(from)} – {formatDateOnlyLong(to)}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {selectedVessel ? selectedVessel.name : 'Semua kapal'} · Hanya trip terverifikasi
              </p>
            </div>
            <p className="text-xs text-muted-foreground">Zona waktu WIB</p>
          </div>

          {ownerReport && ownerReport.attention.waitingReview > 0 ? (
            <div className="flex flex-col gap-2 rounded-lg border border-warning/30 bg-warning/10 px-3 py-2.5 text-sm sm:flex-row sm:items-center sm:justify-between">
              <p className="flex gap-2">
                <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
                <span>
                  {ownerReport.attention.waitingReview} trip sudah lengkap tetapi belum
                  diverifikasi, sehingga belum masuk laporan ini.
                </span>
              </p>
              <Button asChild variant="outline" size="sm" className="shrink-0">
                <Link href="/owner/verifications">Periksa antrean</Link>
              </Button>
            </div>
          ) : null}

          <ReportKpiCards summary={report.summary} />
          <ReportDetailStats summary={report.summary} />

          {report.summary.tripsWithoutRevenue > 0 ? (
            <div className="flex gap-2 rounded-lg border border-warning/30 bg-warning/10 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
              <p>
                {report.summary.tripsWithoutRevenue} trip terverifikasi belum memiliki data
                pendapatan. Periksa tarif rute dan laporan ABK terkait.
              </p>
            </div>
          ) : null}

          {hasData ? (
            <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
              <Card>
                <CardHeader>
                  <CardTitle>Tren pendapatan dan biaya</CardTitle>
                  <CardDescription>
                    Nilai harian; biaya mencakup BBM, biaya lain, dan perawatan.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <FinanceTrendChart data={report.daily} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Komposisi biaya</CardTitle>
                  <CardDescription>Total biaya pada periode terpilih.</CardDescription>
                </CardHeader>
                <CardContent>
                  <CostBreakdownChart data={report.costBreakdown} />
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center gap-3 px-4 py-12 text-center">
                <div className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <FileText className="size-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-medium">Belum ada trip terverifikasi pada periode ini.</p>
                  <p className="mt-1 max-w-md text-sm text-muted-foreground">
                    Pilih periode lain, atau selesaikan verifikasi laporan agar data masuk ke
                    laporan.
                  </p>
                </div>
                <Button asChild variant="outline" className="h-10">
                  <Link href="/owner/verifications">Buka antrean verifikasi</Link>
                </Button>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Ship className="size-4 text-primary" aria-hidden="true" />
                Performa kapal
              </CardTitle>
              <CardDescription>
                Biaya perawatan dibebankan ke kapal sesuai tanggal catatan, bukan ke pelayaran.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {report.vessels.length === 0 ? (
                <p className="rounded-lg border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
                  Belum ada data kapal pada periode ini.
                </p>
              ) : (
                <div className="overflow-x-auto" data-testid="vessel-table">
                  <Table className="min-w-[980px]">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Kapal</TableHead>
                        <TableHead className="text-right">Trip</TableHead>
                        <TableHead className="text-right">Penumpang</TableHead>
                        <TableHead className="text-right">Okupansi</TableHead>
                        <TableHead className="text-right">Pendapatan</TableHead>
                        <TableHead className="text-right">BBM</TableHead>
                        <TableHead className="text-right">Biaya lain</TableHead>
                        <TableHead className="text-right">Perawatan</TableHead>
                        <TableHead className="text-right">Estimasi laba</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {report.vessels.map((vessel) => (
                        <TableRow key={vessel.vesselId}>
                          <TableCell className="font-medium">{vessel.vesselName}</TableCell>
                          <TableCell className="text-right tabular-nums">
                            {vessel.tripCount}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {formatDecimal(vessel.passengerCount)}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {vessel.occupancyPercent === null
                              ? '—'
                              : formatPercent(vessel.occupancyPercent)}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {formatRupiah(vessel.revenue)}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {formatRupiah(vessel.fuelCost)}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {formatRupiah(vessel.otherExpenseCost)}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {formatRupiah(vessel.maintenanceCost)}
                          </TableCell>
                          <TableCell className="text-right font-medium tabular-nums">
                            {formatRupiah(vessel.netEstimate)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Rincian pelayaran</CardTitle>
              <CardDescription>
                Hanya trip terverifikasi yang dihitung. Biaya perawatan tidak dialokasikan ke baris
                pelayaran.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {report.voyages.length === 0 ? (
                <p className="rounded-lg border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
                  Belum ada pelayaran terverifikasi pada periode ini.
                </p>
              ) : (
                <div className="overflow-x-auto" data-testid="voyage-table">
                  <Table className="min-w-[900px]">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Tanggal</TableHead>
                        <TableHead>Pelayaran</TableHead>
                        <TableHead>Kapal</TableHead>
                        <TableHead>Sopir</TableHead>
                        <TableHead className="text-right">Trip</TableHead>
                        <TableHead className="text-right">Penumpang</TableHead>
                        <TableHead className="text-right">Pendapatan</TableHead>
                        <TableHead className="text-right">Biaya</TableHead>
                        <TableHead className="text-right">Estimasi laba</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {report.voyages.map((voyage) => (
                        <TableRow key={voyage.voyageId}>
                          <TableCell className="whitespace-nowrap">
                            {formatDateOnlyLong(voyage.date)}
                          </TableCell>
                          <TableCell className="font-medium">
                            {formatVoyageLabel(voyage.voyageNumber)}
                          </TableCell>
                          <TableCell>{voyage.vesselName ?? '—'}</TableCell>
                          <TableCell>{voyage.driverName ?? '—'}</TableCell>
                          <TableCell className="text-right tabular-nums">
                            {voyage.verifiedTripCount}/{voyage.totalTripCount}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {formatDecimal(voyage.passengerCount)}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {formatRupiah(voyage.revenue)}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {formatRupiah(voyage.operatingExpense)}
                          </TableCell>
                          <TableCell className="text-right font-medium tabular-nums">
                            {formatRupiah(voyage.netEstimate)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          {report.maintenance.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Biaya perawatan</CardTitle>
                <CardDescription>
                  Catatan perawatan pada periode dan kapal yang dipilih.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto" data-testid="maintenance-table">
                  <Table className="min-w-[640px]">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Tanggal</TableHead>
                        <TableHead>Kapal</TableHead>
                        <TableHead>Jenis perawatan</TableHead>
                        <TableHead className="text-right">Biaya</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {report.maintenance.map((record) => (
                        <TableRow key={record.id}>
                          <TableCell className="whitespace-nowrap">
                            {formatDateOnlyLong(record.date)}
                          </TableCell>
                          <TableCell>{record.vesselName}</TableCell>
                          <TableCell>{record.serviceType}</TableCell>
                          <TableCell className="text-right tabular-nums">
                            {formatRupiah(record.cost)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          ) : null}

          <div className="flex gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <p>
              Pendapatan dan laba bersih adalah estimasi dari tarif rute saat laporan ABK disimpan,
              bukan pembukuan final. Hanya trip berstatus terverifikasi yang dihitung; perawatan
              dimasukkan sesuai tanggal catatan.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
