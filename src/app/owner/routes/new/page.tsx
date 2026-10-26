import type { Metadata } from 'next';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RouteForm } from '@/features/master-data/components/route-form';
import { createRouteAction } from '@/features/master-data/actions';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Tambah Rute',
};

export default async function NewRoutePage() {
  await requireRole('owner');

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
          <Link href="/owner/routes">
            <ArrowLeft aria-hidden="true" />
            Kembali ke rute
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Tambah Rute</h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Rute baru dapat dipakai pada jadwal setelah disimpan.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Data rute</CardTitle>
          <CardDescription>Kombinasi asal dan tujuan harus unik.</CardDescription>
        </CardHeader>
        <CardContent>
          <RouteForm
            mode="create"
            action={createRouteAction}
            initialValues={{
              origin: '',
              destination: '',
              fare: '',
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
