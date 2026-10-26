import type { Metadata } from 'next';

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserForm } from '@/features/users/components/user-form';
import { updateUserAction } from '@/features/users/actions';
import { countActiveOwners, getUserById } from '@/features/users/queries';
import { requireRole } from '@/server/auth/guard';

export const metadata: Metadata = {
  title: 'Ubah Akun',
};

interface EditUserPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditUserPage({ params }: EditUserPageProps) {
  const actor = await requireRole('owner');
  const { id } = await params;
  const [user, activeOwnerCount] = await Promise.all([getUserById(id), countActiveOwners()]);

  if (!user) {
    notFound();
  }

  const isSelf = user.id === actor.id;
  const isLastActiveOwner = user.role === 'owner' && user.active && activeOwnerCount <= 1;
  const lockRoleAndStatus = isSelf || isLastActiveOwner;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
          <Link href="/owner/users">
            <ArrowLeft aria-hidden="true" />
            Kembali ke akun pengguna
          </Link>
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Ubah Akun</h1>
          {isSelf ? <Badge variant="outline">Akun Anda</Badge> : null}
        </div>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Ubah data akun, role, status aktif, atau password.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{user.name}</CardTitle>
          <CardDescription>
            @{user.username} · {user.active ? 'Akun aktif' : 'Akun nonaktif'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <UserForm
            mode="edit"
            action={updateUserAction}
            initialValues={{
              id: user.id,
              name: user.name,
              username: user.username,
              role: user.role,
              phone: user.phone ?? '',
              active: user.active,
            }}
            lockRoleAndStatus={lockRoleAndStatus}
          />
        </CardContent>
      </Card>
    </div>
  );
}
