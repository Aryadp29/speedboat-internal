import type { Metadata } from 'next';

import Link from 'next/link';
import { Plus } from 'lucide-react';

import { SavedBanner } from '@/components/shared/form-feedback';
import { Badge } from '@/components/ui/badge';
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
import { DIRECTION_LABELS, formatRouteLabel } from '@/features/master-data/labels';
import { listSchedules } from '@/features/master-data/queries';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Jadwal',
};

interface SchedulesPageProps {
  searchParams: Promise<{ saved?: string }>;
}

export default async function SchedulesPage({ searchParams }: SchedulesPageProps) {
  await requireRole('owner');
  const { saved } = await searchParams;
  const schedules = await listSchedules();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Master data</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">Jadwal</h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Atur paket voyage berangkat dan pulang. Jadwal dipakai untuk membuat pelayaran harian.
          </p>
        </div>
        <Button asChild className="h-10 shrink-0">
          <Link href="/owner/schedules/new">
            <Plus aria-hidden="true" />
            Tambah jadwal
          </Link>
        </Button>
      </div>

      <SavedBanner saved={saved} />

      <Card>
        <CardContent className="p-0">
          <Table className="min-w-[700px]">
            <TableHeader>
              <TableRow>
                <TableHead>Voyage</TableHead>
                <TableHead>Rute</TableHead>
                <TableHead>Jam berangkat</TableHead>
                <TableHead>Arah</TableHead>
                <TableHead>Trip</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {schedules.map((schedule) => (
                <TableRow key={schedule.id}>
                  <TableCell className="font-medium">Voyage {schedule.voyageNumber}</TableCell>
                  <TableCell>{formatRouteLabel(schedule.route)}</TableCell>
                  <TableCell>{schedule.departureTime} WIB</TableCell>
                  <TableCell>
                    <Badge variant={schedule.direction === 'berangkat' ? 'secondary' : 'outline'}>
                      {DIRECTION_LABELS[schedule.direction]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {schedule._count.trips} trip
                  </TableCell>
                  <TableCell className="text-right">
                    <Button asChild variant="ghost" size="sm">
                      <Link href={`/owner/schedules/${schedule.id}`}>Ubah</Link>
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
