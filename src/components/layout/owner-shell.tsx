import type { ReactNode } from 'react';

import Link from 'next/link';
import { LayoutDashboard } from 'lucide-react';

import { AppLogo } from '@/components/shared/app-logo';
import { getRoleLabel } from '@/server/auth/roles';
import type { AuthUser } from '@/server/auth/guard';

import { LogoutButton } from './logout-button';

interface OwnerShellProps {
  user: AuthUser;
  children: ReactNode;
}

export function OwnerShell({ user, children }: OwnerShellProps) {
  const roleLabel = getRoleLabel(user.role);
  const initial = user.name.charAt(0).toUpperCase();

  return (
    <div className="min-h-svh bg-muted/30">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r bg-sidebar text-sidebar-foreground md:flex">
        <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-5">
          <AppLogo className="size-9 bg-sidebar-primary text-sidebar-primary-foreground" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Speedboat Internal</p>
            <p className="truncate text-xs text-sidebar-foreground/60">Makarti Jaya–Palembang</p>
          </div>
        </div>

        <nav aria-label="Navigasi utama" className="flex-1 px-3 py-4">
          <Link
            href="/owner"
            aria-current="page"
            className="flex h-10 items-center gap-2 rounded-lg bg-sidebar-accent px-3 text-sm font-medium text-sidebar-accent-foreground"
          >
            <LayoutDashboard className="size-4" aria-hidden="true" />
            Dasbor
          </Link>
        </nav>

        <div className="border-t border-sidebar-border p-4">
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground">
              {initial}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-sidebar-foreground/60">
                {roleLabel} · @{user.username}
              </p>
            </div>
          </div>
          <LogoutButton className="mt-3" variant="outline" />
        </div>
      </aside>

      <div className="md:pl-64">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-background/95 px-4 backdrop-blur md:hidden">
          <div className="flex min-w-0 items-center gap-2">
            <AppLogo className="size-8" />
            <span className="truncate text-sm font-semibold">Speedboat Internal</span>
          </div>
          <LogoutButton iconOnly variant="ghost" size="icon-lg" />
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8 md:py-10">{children}</main>
      </div>
    </div>
  );
}
