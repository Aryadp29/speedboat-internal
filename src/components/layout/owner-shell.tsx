import type { ReactNode } from 'react';

import { Sparkles } from 'lucide-react';

import { AppLogo } from '@/components/shared/app-logo';
import { getRoleLabel } from '@/server/auth/roles';
import type { AuthUser } from '@/server/auth/guard';

import { LogoutButton } from './logout-button';
import { OwnerMobileNav } from './owner-mobile-nav';
import { OwnerNavLinks } from './owner-nav';

interface OwnerShellProps {
  user: AuthUser;
  children: ReactNode;
}

export function OwnerShell({ user, children }: OwnerShellProps) {
  const roleLabel = getRoleLabel(user.role);
  const initial = user.name.charAt(0).toUpperCase();

  return (
    <div className="mesh-backdrop min-h-svh">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex">
        <div className="relative flex h-16 items-center gap-3 overflow-hidden border-b border-sidebar-border px-5">
          <div
            className="pointer-events-none absolute -top-12 -right-8 size-28 rounded-full bg-sidebar-primary/25 blur-2xl"
            aria-hidden="true"
          />
          <AppLogo className="relative size-9 shadow-lg shadow-black/25 ring-1 ring-white/20" />
          <div className="relative min-w-0">
            <p className="truncate text-sm font-semibold tracking-tight">Speedboat Internal</p>
            <p className="truncate text-xs text-sidebar-foreground/60">Makarti Jaya–Palembang</p>
          </div>
        </div>

        <OwnerNavLinks className="flex-1 overflow-y-auto px-3 py-4" />

        <div className="border-t border-sidebar-border p-4">
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground ring-2 ring-white/15">
              {initial}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-sidebar-foreground/60">
                {roleLabel} · @{user.username}
              </p>
            </div>
          </div>
          <LogoutButton
            className="mt-3 w-full"
            variant="outline"
            buttonClassName="border-white/15 bg-white/5 text-sidebar-foreground shadow-none hover:border-white/25 hover:bg-white/10 hover:text-white"
          />
          <p className="mt-3 flex items-center gap-1.5 text-[0.65rem] text-sidebar-foreground/45">
            <Sparkles className="size-3" aria-hidden="true" />
            Fase 10 — Pengerasan &amp; Serah Terima
          </p>
        </div>
      </aside>

      <div className="md:pl-64">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-border/70 bg-background/80 px-4 backdrop-blur-xl md:hidden">
          <div className="flex min-w-0 items-center gap-1">
            <OwnerMobileNav />
            <AppLogo className="size-8" />
            <span className="truncate text-sm font-semibold">Speedboat Internal</span>
          </div>
          <LogoutButton iconOnly variant="ghost" size="icon-lg" />
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8 md:py-10">
          <div className="animate-enter">{children}</div>
        </main>
      </div>
    </div>
  );
}
