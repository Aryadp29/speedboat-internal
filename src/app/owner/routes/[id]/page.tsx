import type { Metadata } from 'next';

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Info } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RouteForm } from '@/features/master-data/components/route-form';
import { updateRouteAction } from '@/features/master-data/actions';
import { formatRouteLabel } from '@/features/master-data/labels';
import { getRouteById } from '@/features/master-data/queries';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Ubah Rute',
};

interface EditRoutePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditRoutePage({ params }: EditRoutePageProps) {
  await requireRole('owner');
  const { id } = await params;
  const route = await getRouteById(id);

  if (!route) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
          <Link href="/owner/routes">
            <ArrowLeft aria-hidden="true" />
            Kembali ke rute
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Ubah Rute</h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Perbarui asal, tujuan, atau tarif rute.
        </p>
      </div>

      {route._count.schedules > 0 ? (
        <div className="flex gap-2 rounded-lg border border-primary/15 bg-primary/5 px-3 py-2.5 text-sm text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <span>
            Rute ini dipakai pada {route._count.schedules} jadwal. Perubahan tarif berlaku untuk
            perhitungan pendapatan berikutnya; nominal pendapatan yang sudah tercatat tidak berubah.
          </span>
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>{formatRouteLabel(route)}</CardTitle>
          <CardDescription>Kombinasi asal dan tujuan harus unik.</CardDescription>
        </CardHeader>
        <CardContent>
          <RouteForm
            mode="edit"
            action={updateRouteAction}
            initialValues={{
              id: route.id,
              origin: route.origin,
              destination: route.destination,
              fare: route.fare === null ? '' : String(route.fare),
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
