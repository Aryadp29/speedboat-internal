import type { Metadata } from 'next';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MaintenanceForm } from '@/features/maintenance/components/maintenance-form';
import { createMaintenanceAction } from '@/features/maintenance/actions';
import { toMaintenanceSourceTripInfo } from '@/features/maintenance/labels';
import { getMaintenanceTripSource } from '@/features/maintenance/queries';
import { listVessels } from '@/features/master-data/queries';
import { formatDateOnly, getWibDateOnly } from '@/lib/date';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Tambah Perawatan',
};

interface NewMaintenancePageProps {
  searchParams: Promise<{ vesselId?: string; sourceTripId?: string }>;
}

export default async function NewMaintenancePage({ searchParams }: NewMaintenancePageProps) {
  await requireRole('owner');
  const params = await searchParams;
  const today = getWibDateOnly();
  const [vessels, sourceTripRecord] = await Promise.all([
    listVessels(),
    params.sourceTripId ? getMaintenanceTripSource(params.sourceTripId) : Promise.resolve(null),
  ]);

  const sourceTrip = toMaintenanceSourceTripInfo(sourceTripRecord);
  const requestedVesselId =
    params.vesselId && vessels.some((vessel) => vessel.id === params.vesselId)
      ? params.vesselId
      : '';
  const initialVesselId =
    sourceTripRecord?.voyage.vesselId || requestedVesselId || vessels[0]?.id || '';
  const initialDate = sourceTripRecord
    ? formatDateOnly(sourceTripRecord.date)
    : formatDateOnly(today);
  const missingSourceTrip = Boolean(params.sourceTripId && !sourceTripRecord);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
          <Link href="/owner/maintenance">
            <ArrowLeft aria-hidden="true" />
            Kembali ke perawatan
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Tambah Perawatan</h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Catat pekerjaan perawatan yang sudah dilakukan beserta biaya aktualnya.
        </p>
      </div>

      {missingSourceTrip ? (
        <div className="rounded-lg border border-warning/25 bg-warning/10 px-3 py-2.5 text-sm text-muted-foreground">
          Trip sumber tidak ditemukan. Catatan tetap dapat disimpan tanpa tautan trip.
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Data perawatan</CardTitle>
          <CardDescription>
            Tanggal tidak boleh melewati hari ini. Kapal dan trip sumber harus sesuai.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {vessels.length === 0 ? (
            <div className="space-y-3 rounded-lg border border-dashed px-4 py-6 text-center">
              <p className="text-sm font-medium">Belum ada kapal yang dapat dicatat.</p>
              <Button asChild variant="outline">
                <Link href="/owner/vessels/new">Tambah kapal</Link>
              </Button>
            </div>
          ) : (
            <MaintenanceForm
              mode="create"
              action={createMaintenanceAction}
              vessels={vessels}
              initialValues={{
                vesselId: initialVesselId,
                date: initialDate,
                serviceType: '',
                cost: '',
                description: sourceTripRecord?.issueNotes ?? '',
              }}
              sourceTrip={sourceTrip}
              today={formatDateOnly(today)}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
