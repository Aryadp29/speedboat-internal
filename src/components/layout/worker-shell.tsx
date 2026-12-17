import type { ReactNode } from 'react';

import Link from 'next/link';
import { Home, LogOut, Ship } from 'lucide-react';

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
  const initial = user.name.charAt(0).toUpperCase();

  return (
    <div className="mesh-backdrop min-h-svh pb-24">
      <header className="sticky top-0 z-10 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-md items-center gap-3 px-4 py-3">
          <div className="relative shrink-0">
            <AppLogo className="size-10 shadow-lg shadow-primary/25 ring-1 ring-primary/20" />
            <span
              className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-background bg-success"
              aria-hidden="true"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold tracking-tight">Speedboat Internal</p>
            <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
              <Ship className="size-3" aria-hidden="true" />
              {user.name} · {roleLabel}
            </p>
          </div>
          <div
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary ring-1 ring-primary/20"
            aria-hidden="true"
          >
            {initial}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-md px-4 py-5">
        <div className="animate-enter">{children}</div>
      </main>

      <nav
        aria-label="Navigasi utama"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-border/70 bg-background/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl"
      >
        <div className="mx-auto grid max-w-md grid-cols-2">
          <Link
            href={homeHref}
            aria-current="page"
            className="group relative flex min-h-16 flex-col items-center justify-center gap-1 text-primary transition-colors active:bg-muted/60"
          >
            <span
              className="absolute top-0 left-1/2 h-0.5 w-10 -translate-x-1/2 rounded-b-full bg-primary"
              aria-hidden="true"
            />
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 transition-transform duration-200 group-active:scale-95">
              <Home className="size-5" aria-hidden="true" />
            </span>
            <span className="text-xs font-medium">Beranda</span>
          </Link>
          <form action={logoutAction} className="contents">
            <button
              type="submit"
              className="group flex min-h-16 flex-col items-center justify-center gap-1 text-muted-foreground transition-colors hover:text-foreground active:bg-muted/60"
            >
              <span className="flex size-9 items-center justify-center rounded-xl transition-all duration-200 group-hover:bg-destructive/10 group-hover:text-destructive group-active:scale-95">
                <LogOut className="size-5" aria-hidden="true" />
              </span>
              <span className="text-xs font-medium">Keluar</span>
            </button>
          </form>
        </div>
      </nav>
    </div>
  );
}
