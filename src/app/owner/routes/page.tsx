import type { Metadata } from 'next';

import Link from 'next/link';
import { Plus } from 'lucide-react';

import { SavedBanner } from '@/components/shared/form-feedback';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatRouteLabel } from '@/features/master-data/labels';
import { listRoutes } from '@/features/master-data/queries';
import { formatRupiah } from '@/lib/format';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Rute',
};

interface RoutesPageProps {
  searchParams: Promise<{ saved?: string }>;
}

export default async function RoutesPage({ searchParams }: RoutesPageProps) {
  await requireRole('owner');
  const { saved } = await searchParams;
  const routes = await listRoutes();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Master data</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">Rute</h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Kelola asal, tujuan, dan tarif penumpang. Tarif menjadi dasar perhitungan pendapatan.
          </p>
        </div>
        <Button asChild className="h-10 shrink-0">
          <Link href="/owner/routes/new">
            <Plus aria-hidden="true" />
            Tambah rute
          </Link>
        </Button>
      </div>

      <SavedBanner saved={saved} />

      <Card>
        <CardContent className="p-0">
          <Table className="min-w-[680px]">
            <TableHeader>
              <TableRow>
                <TableHead>Rute</TableHead>
                <TableHead>Tarif per penumpang</TableHead>
                <TableHead>Jadwal</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {routes.map((route) => (
                <TableRow key={route.id}>
                  <TableCell className="font-medium">{formatRouteLabel(route)}</TableCell>
                  <TableCell>
                    {route.fare === null ? (
                      <span className="text-muted-foreground">Belum diatur</span>
                    ) : (
                      formatRupiah(route.fare)
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {route._count.schedules} jadwal
                  </TableCell>
                  <TableCell className="text-right">
                    <Button asChild variant="ghost" size="sm">
                      <Link href={`/owner/routes/${route.id}`}>Ubah</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
