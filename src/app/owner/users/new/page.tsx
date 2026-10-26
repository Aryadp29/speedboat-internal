import type { Metadata } from 'next';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserForm } from '@/features/users/components/user-form';
import { createUserAction } from '@/features/users/actions';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Tambah Akun',
};

export default async function NewUserPage() {
  await requireRole('owner');

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
          <Link href="/owner/users">
            <ArrowLeft aria-hidden="true" />
            Kembali ke akun pengguna
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Tambah Akun</h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Buat akun baru untuk owner, sopir, atau ABK. Password disimpan dalam bentuk hash.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Data akun</CardTitle>
          <CardDescription>Semua kolom bertanda wajib harus diisi.</CardDescription>
        </CardHeader>
        <CardContent>
          <UserForm
            mode="create"
            action={createUserAction}
            initialValues={{
              name: '',
              username: '',
              role: 'abk',
              phone: '',
              active: true,
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
