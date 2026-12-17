import type { Metadata } from 'next';

import Link from 'next/link';
import { ArrowRight, CalendarDays, ChartSpline, FileText, Info, Sparkles } from 'lucide-react';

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
import { CostBreakdownChart, FinanceTrendChart } from '@/features/reports/components/report-charts';
import { ReportAttentionCards, ReportKpiCards } from '@/features/reports/components/report-summary';
import { getOwnerReport } from '@/features/reports/service';
import { getDefaultReportRange } from '@/features/reports/rules';
import { formatDateOnly, formatDateOnlyLong, getWibDateOnly } from '@/lib/date';
import { formatDecimal, formatPercent, formatRupiah } from '@/lib/format';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Dasbor',
};

export default async function OwnerDashboardPage() {
  const user = await requireRole('owner');
  const today = getWibDateOnly();
  const range = getDefaultReportRange(today, 30);
  const { report, attention } = await getOwnerReport(range);
  const hasData = report.summary.verifiedTripCount > 0 || report.summary.maintenanceCost > 0;
  const reportHref = `/owner/reports?from=${formatDateOnly(range.from)}&to=${formatDateOnly(range.to)}`;

  return (
    <div className="space-y-8">
      <div className="animate-enter flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">
              <Sparkles aria-hidden="true" />
              Ringkasan
            </Badge>
            <Badge variant="outline">Fase 9 — Prediksi</Badge>
          </div>
          <h1 className="gradient-text mt-2 text-2xl font-bold tracking-tight md:text-4xl">
            Selamat datang, {user.name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Ringkasan 30 hari terakhir dari trip yang sudah diverifikasi. Gunakan laporan untuk
            melihat rincian pendapatan, biaya, dan performa setiap kapal, serta prediksi untuk
            merencanakan kebutuhan kapal.
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Periode {formatDateOnlyLong(range.from)} – {formatDateOnlyLong(range.to)} WIB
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
            <Link href={reportHref}>
              <FileText aria-hidden="true" />
              Lihat laporan
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-10">
            <Link href="/owner/predictions">
              <ChartSpline aria-hidden="true" />
              Lihat prediksi
            </Link>
          </Button>
        </div>
      </div>

      <ReportKpiCards summary={report.summary} />

      <ReportAttentionCards attention={attention} />

      {hasData ? (
        <>
          <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
            <Card>
              <CardHeader>
                <CardTitle>Tren pendapatan dan biaya</CardTitle>
                <CardDescription>
                  Nilai harian dari trip terverifikasi, termasuk biaya perawatan pada tanggalnya.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FinanceTrendChart data={report.daily} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Komposisi biaya</CardTitle>
                <CardDescription>BBM, biaya lain, dan perawatan.</CardDescription>
              </CardHeader>
              <CardContent>
                <CostBreakdownChart data={report.costBreakdown} />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-3">
              <div>
                <CardTitle>Performa kapal</CardTitle>
                <CardDescription>
                  Akumulasi trip terverifikasi dan biaya perawatan per kapal.
                </CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm" className="shrink-0">
                <Link href={reportHref}>
                  Rincian
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table className="min-w-[680px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Kapal</TableHead>
                      <TableHead className="text-right">Trip</TableHead>
                      <TableHead className="text-right">Penumpang</TableHead>
                      <TableHead className="text-right">Okupansi</TableHead>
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
                        <TableCell className="text-right font-medium tabular-nums">
                          {formatRupiah(vessel.netEstimate)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 px-4 py-12 text-center">
            <div className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
              <FileText className="size-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-medium">Belum ada data terverifikasi</p>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                Laporan akan muncul setelah trip lengkap diverifikasi Owner. Data yang masih
                menunggu atau dikembalikan tidak dihitung.
              </p>
            </div>
            <Button asChild variant="outline" className="h-10">
              <Link href="/owner/verifications">Buka antrean verifikasi</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        <p>
          Pendapatan dan laba bersih masih berupa estimasi dari tarif rute saat laporan ABK
          disimpan. Hanya trip berstatus terverifikasi yang dihitung dalam laporan.
        </p>
      </div>
    </div>
  );
}
