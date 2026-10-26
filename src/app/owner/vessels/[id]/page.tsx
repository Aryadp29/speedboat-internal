import type { Metadata } from 'next';

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Info } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { VesselForm } from '@/features/master-data/components/vessel-form';
import { updateVesselAction } from '@/features/master-data/actions';
import { getVesselById } from '@/features/master-data/queries';
import { formatDateOnly } from '@/lib/date';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Ubah Kapal',
};

interface EditVesselPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditVesselPage({ params }: EditVesselPageProps) {
  await requireRole('owner');
  const { id } = await params;
  const vessel = await getVesselById(id);

  if (!vessel) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
          <Link href="/owner/vessels">
            <ArrowLeft aria-hidden="true" />
            Kembali ke kapal
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Ubah Kapal</h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Perbarui data master kapal.
        </p>
      </div>

      {vessel._count.voyages > 0 ? (
        <div className="flex gap-2 rounded-lg border border-primary/15 bg-primary/5 px-3 py-2.5 text-sm text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <span>
            Kapal ini dipakai pada {vessel._count.voyages} pelayaran. Perubahan status berlaku untuk
            perencanaan berikutnya; data pelayaran lama tetap tersimpan.
          </span>
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>{vessel.name}</CardTitle>
          <CardDescription>Nama kapal harus unik.</CardDescription>
        </CardHeader>
        <CardContent>
          <VesselForm
            mode="edit"
            action={updateVesselAction}
            initialValues={{
              id: vessel.id,
              name: vessel.name,
              capacity: String(vessel.capacity),
              status: vessel.status,
              documentExpiryDate: formatDateOnly(vessel.documentExpiryDate),
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
