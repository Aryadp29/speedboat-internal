import type { Metadata } from 'next';

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MaintenanceForm } from '@/features/maintenance/components/maintenance-form';
import { updateMaintenanceAction } from '@/features/maintenance/actions';
import { toMaintenanceSourceTripInfo } from '@/features/maintenance/labels';
import { getMaintenanceRecordById } from '@/features/maintenance/queries';
import { listVessels } from '@/features/master-data/queries';
import { formatDateOnly, getWibDateOnly } from '@/lib/date';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Ubah Perawatan',
};

interface EditMaintenancePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditMaintenancePage({ params }: EditMaintenancePageProps) {
  await requireRole('owner');
  const { id } = await params;
  const [record, vessels] = await Promise.all([getMaintenanceRecordById(id), listVessels()]);

  if (!record) {
    notFound();
  }

  const today = getWibDateOnly();
  const sourceTrip = toMaintenanceSourceTripInfo(record.sourceTrip);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
          <Link href="/owner/maintenance">
            <ArrowLeft aria-hidden="true" />
            Kembali ke perawatan
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Ubah Perawatan</h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Perbarui data perawatan bila ada koreksi. Perubahan dicatat pada audit log.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Data perawatan</CardTitle>
          <CardDescription>
            Catatan lama tetap tersimpan dalam riwayat audit. Catatan perawatan tidak dihapus
            permanen.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <MaintenanceForm
            mode="edit"
            action={updateMaintenanceAction}
            vessels={vessels}
            initialValues={{
              id: record.id,
              vesselId: record.vesselId,
              date: formatDateOnly(record.date),
              serviceType: record.serviceType,
              cost: String(record.cost),
              description: record.description ?? '',
            }}
            sourceTrip={sourceTrip}
            today={formatDateOnly(today)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
