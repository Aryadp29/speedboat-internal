import type { Metadata } from 'next';

import Link from 'next/link';
import { ArrowRight, Banknote, CalendarDays, Plus, Ship, Wrench } from 'lucide-react';

import { SavedBanner } from '@/components/shared/form-feedback';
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
import { listVessels } from '@/features/master-data/queries';
import { toMaintenanceSourceTripInfo } from '@/features/maintenance/labels';
import { listMaintenanceRecords } from '@/features/maintenance/queries';
import { sumMaintenanceCosts } from '@/features/maintenance/rules';
import { formatDateOnlyLong, parseDateOnly } from '@/lib/date';
import { formatRupiah } from '@/lib/format';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Perawatan',
};

interface MaintenancePageProps {
  searchParams: Promise<{ vesselId?: string; from?: string; to?: string; saved?: string }>;
}

function parseOptionalDate(value: string | undefined): Date | undefined {
  if (!value) {
    return undefined;
  }

  try {
    return parseDateOnly(value);
  } catch {
    return undefined;
  }
}

export default async function MaintenancePage({ searchParams }: MaintenancePageProps) {
  await requireRole('owner');
  const params = await searchParams;
  const from = parseOptionalDate(params.from);
  const to = parseOptionalDate(params.to);
  const [records, vessels] = await Promise.all([
    listMaintenanceRecords({
      vesselId: params.vesselId || undefined,
      from,
      to,
    }),
    listVessels(),
  ]);

  const totalCost = sumMaintenanceCosts(records);
  const vesselsInMaintenance = vessels.filter((vessel) => vessel.status === 'perawatan').length;
  const invalidRange = Boolean(from && to && from.getTime() > to.getTime());

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium text-primary">Operasional</p>
            <Badge variant="secondary">Fase 7 — Perawatan</Badge>
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">Perawatan</h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Catat servis, biaya, dan keterangan perawatan setiap kapal. Catatan dapat ditautkan ke
            trip yang memiliki kendala.
          </p>
        </div>
        <Button asChild className="h-10 shrink-0">
          <Link href="/owner/maintenance/new">
            <Plus aria-hidden="true" />
            Tambah perawatan
          </Link>
        </Button>
      </div>

      <SavedBanner saved={params.saved} />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card size="sm">
          <CardContent className="flex items-start gap-3 p-4">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Wrench className="size-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Catatan perawatan</p>
              <p className="mt-1 text-xl font-semibold">{records.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardContent className="flex items-start gap-3 p-4">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Banknote className="size-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Total biaya</p>
              <p className="mt-1 truncate text-xl font-semibold">{formatRupiah(totalCost)}</p>
            </div>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardContent className="flex items-start gap-3 p-4">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-warning/15 text-warning">
              <Ship className="size-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Kapal dalam perawatan</p>
              <p className="mt-1 text-xl font-semibold">{vesselsInMaintenance}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarDays className="size-4 text-primary" aria-hidden="true" />
            Filter riwayat
          </CardTitle>
          <CardDescription>Batasi catatan berdasarkan kapal dan rentang tanggal.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action="/owner/maintenance" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="filter-vessel">Kapal</Label>
              <NativeSelect
                id="filter-vessel"
                name="vesselId"
                defaultValue={params.vesselId ?? ''}
                className="h-10"
              >
                <option value="">Semua kapal</option>
                {vessels.map((vessel) => (
                  <option key={vessel.id} value={vessel.id}>
                    {vessel.name}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="space-y-2">
              <Label htmlFor="filter-from">Dari tanggal</Label>
              <Input
                id="filter-from"
                name="from"
                type="date"
                defaultValue={params.from ?? ''}
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="filter-to">Sampai tanggal</Label>
              <Input
                id="filter-to"
                name="to"
                type="date"
                defaultValue={params.to ?? ''}
                className="h-10"
              />
            </div>
            <div className="flex items-end gap-2">
              <Button type="submit" variant="secondary" className="h-10 flex-1">
                Terapkan
              </Button>
              <Button asChild variant="ghost" className="h-10">
                <Link href="/owner/maintenance">Reset</Link>
              </Button>
            </div>
          </form>
          {invalidRange ? (
            <p className="mt-3 text-xs text-destructive">
              Tanggal awal harus sama dengan atau sebelum tanggal akhir.
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Riwayat perawatan</CardTitle>
          <CardDescription>
            {records.length > 0
              ? `${records.length} catatan ditampilkan, terbaru lebih dahulu.`
              : 'Belum ada catatan yang cocok dengan filter.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {records.length === 0 ? (
            <div className="space-y-3 rounded-lg border border-dashed px-4 py-8 text-center">
              <p className="text-sm font-medium">Belum ada catatan perawatan.</p>
              <p className="text-xs text-muted-foreground">
                Catat servis rutin atau perbaikan yang sudah dilakukan agar biaya kapal tetap
                terjejak.
              </p>
              <Button asChild variant="outline" className="h-10">
                <Link href="/owner/maintenance/new">Tambah perawatan</Link>
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table className="min-w-[900px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Kapal</TableHead>
                    <TableHead>Jenis perawatan</TableHead>
                    <TableHead>Biaya</TableHead>
                    <TableHead>Sumber trip</TableHead>
                    <TableHead>Keterangan</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {records.map((record) => {
                    const sourceTrip = toMaintenanceSourceTripInfo(record.sourceTrip);

                    return (
                      <TableRow key={record.id}>
                        <TableCell className="whitespace-nowrap">
                          {formatDateOnlyLong(record.date)}
                        </TableCell>
                        <TableCell className="font-medium">{record.vessel.name}</TableCell>
                        <TableCell>{record.serviceType}</TableCell>
                        <TableCell className="whitespace-nowrap">
                          {formatRupiah(record.cost)}
                        </TableCell>
                        <TableCell>
                          {sourceTrip ? (
                            <Link
                              href={sourceTrip.href}
                              className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
                            >
                              {sourceTrip.label}
                              <ArrowRight className="size-3" aria-hidden="true" />
                            </Link>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell className="max-w-xs">
                          {record.description ? (
                            <span className="line-clamp-2" title={record.description}>
                              {record.description}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button asChild variant="ghost" size="sm">
                            <Link href={`/owner/maintenance/${record.id}`}>Ubah</Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
