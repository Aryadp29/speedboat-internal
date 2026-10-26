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
import { listUsers } from '@/features/users/queries';
import { requireRole } from '@/server/auth/guard';
import { getRoleLabel } from '@/server/auth/roles';

export const metadata: Metadata = {
  title: 'Akun Pengguna',
};

interface UsersPageProps {
  searchParams: Promise<{ saved?: string }>;
}

export default async function UsersPage({ searchParams }: UsersPageProps) {
  const actor = await requireRole('owner');
  const { saved } = await searchParams;
  const users = await listUsers();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Master data</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">Akun Pengguna</h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Kelola akun owner, sopir, dan ABK. Akun tidak dihapus agar riwayat kerja tetap utuh;
            gunakan status nonaktif untuk mencabut akses.
          </p>
        </div>
        <Button asChild className="h-10 shrink-0">
          <Link href="/owner/users/new">
            <Plus aria-hidden="true" />
            Tambah akun
          </Link>
        </Button>
      </div>

      <SavedBanner saved={saved} />

      <Card>
        <CardContent className="p-0">
          <Table className="min-w-[760px]">
            <TableHeader>
              <TableRow>
                <TableHead>Nama</TableHead>
                <TableHead>Username</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Telepon</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{user.name}</span>
                      {user.id === actor.id ? <Badge variant="outline">Anda</Badge> : null}
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{user.username}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        user.role === 'owner'
                          ? 'default'
                          : user.role === 'sopir'
                            ? 'outline'
                            : 'secondary'
                      }
                    >
                      {getRoleLabel(user.role)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{user.phone ?? '—'}</TableCell>
                  <TableCell>
                    <Badge variant={user.active ? 'success' : 'destructive'}>
                      {user.active ? 'Aktif' : 'Nonaktif'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button asChild variant="ghost" size="sm">
                      <Link href={`/owner/users/${user.id}`}>Ubah</Link>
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
