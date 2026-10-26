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
import { VESSEL_STATUS_LABELS } from '@/features/master-data/labels';
import { listVessels } from '@/features/master-data/queries';
import { formatDateOnlyLong, getWibDateOnly } from '@/lib/date';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Kapal',
};

interface VesselsPageProps {
  searchParams: Promise<{ saved?: string }>;
}

export default async function VesselsPage({ searchParams }: VesselsPageProps) {
  await requireRole('owner');
  const { saved } = await searchParams;
  const vessels = await listVessels();
  const today = getWibDateOnly();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Master data</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">Kapal</h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Kelola kapal, kapasitas, status operasional, dan masa berlaku dokumen.
          </p>
        </div>
        <Button asChild className="h-10 shrink-0">
          <Link href="/owner/vessels/new">
            <Plus aria-hidden="true" />
            Tambah kapal
          </Link>
        </Button>
      </div>

      <SavedBanner saved={saved} />

      <Card>
        <CardContent className="p-0">
          <Table className="min-w-[720px]">
            <TableHeader>
              <TableRow>
                <TableHead>Nama kapal</TableHead>
                <TableHead>Kapasitas</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Dokumen berlaku</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vessels.map((vessel) => {
                const expired = vessel.documentExpiryDate < today;

                return (
                  <TableRow key={vessel.id}>
                    <TableCell className="font-medium">{vessel.name}</TableCell>
                    <TableCell>{vessel.capacity} penumpang</TableCell>
                    <TableCell>
                      <Badge variant={vessel.status === 'aktif' ? 'success' : 'warning'}>
                        {VESSEL_STATUS_LABELS[vessel.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>{formatDateOnlyLong(vessel.documentExpiryDate)}</span>
                        {expired ? <Badge variant="destructive">Kedaluwarsa</Badge> : null}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/owner/vessels/${vessel.id}`}>Ubah</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
