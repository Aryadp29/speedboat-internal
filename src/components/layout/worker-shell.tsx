import type { ReactNode } from 'react';

import Link from 'next/link';
import { Home, LogOut } from 'lucide-react';

import { AppLogo } from '@/components/shared/app-logo';
import { logoutAction } from '@/features/auth/actions';
import { getRoleLabel } from '@/server/auth/roles';
import type { AuthUser } from '@/server/auth/guard';

interface WorkerShellProps {
  user: AuthUser;
  homeHref: string;
  children: ReactNode;
}

export function WorkerShell({ user, homeHref, children }: WorkerShellProps) {
  const roleLabel = getRoleLabel(user.role);

  return (
    <div className="min-h-svh bg-muted/30 pb-24">
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-md items-center gap-3 px-4 py-3">
          <AppLogo className="size-10" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Speedboat Internal</p>
            <p className="truncate text-xs text-muted-foreground">
              {user.name} · {roleLabel}
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-md px-4 py-5">{children}</main>

      <nav
        aria-label="Navigasi utama"
        className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
      >
        <div className="mx-auto grid max-w-md grid-cols-2">
          <Link
            href={homeHref}
            aria-current="page"
            className="flex min-h-16 flex-col items-center justify-center gap-1 text-primary transition-colors active:bg-muted"
          >
            <Home className="size-5" aria-hidden="true" />
            <span className="text-xs font-medium">Beranda</span>
          </Link>
          <form action={logoutAction} className="contents">
            <button
              type="submit"
              className="flex min-h-16 flex-col items-center justify-center gap-1 text-muted-foreground transition-colors hover:text-foreground active:bg-muted"
            >
              <LogOut className="size-5" aria-hidden="true" />
              <span className="text-xs font-medium">Keluar</span>
            </button>
          </form>
        </div>
      </nav>
    </div>
  );
}
