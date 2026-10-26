import type { Metadata } from 'next';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { VesselForm } from '@/features/master-data/components/vessel-form';
import { createVesselAction } from '@/features/master-data/actions';
import { addDays, formatDateOnly, getWibDateOnly } from '@/lib/date';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Tambah Kapal',
};

export default async function NewVesselPage() {
  await requireRole('owner');
  const defaultExpiry = formatDateOnly(addDays(getWibDateOnly(), 365));

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
          <Link href="/owner/vessels">
            <ArrowLeft aria-hidden="true" />
            Kembali ke kapal
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Tambah Kapal</h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Kapal baru dapat langsung dipakai pada pelayaran berikutnya.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Data kapal</CardTitle>
          <CardDescription>Nama kapal harus unik.</CardDescription>
        </CardHeader>
        <CardContent>
          <VesselForm
            mode="create"
            action={createVesselAction}
            initialValues={{
              name: '',
              capacity: '',
              status: 'aktif',
              documentExpiryDate: defaultExpiry,
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
