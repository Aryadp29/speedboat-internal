'use client';

import { useState } from 'react';

import { Menu, X } from 'lucide-react';

import { AppLogo } from '@/components/shared/app-logo';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

import { OwnerNavLinks } from './owner-nav';

export function OwnerMobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon-lg" aria-label="Buka menu">
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        showCloseButton={false}
        className="w-72 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground"
      >
        <SheetTitle className="sr-only">Menu utama</SheetTitle>
        <SheetDescription className="sr-only">Navigasi area owner</SheetDescription>

        <div className="flex h-16 items-center justify-between gap-3 border-b border-sidebar-border px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <AppLogo className="size-8 bg-sidebar-primary text-sidebar-primary-foreground" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">Speedboat Internal</p>
              <p className="truncate text-xs text-sidebar-foreground/60">Makarti Jaya–Palembang</p>
            </div>
          </div>
          <SheetClose asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
              aria-label="Tutup menu"
            >
              <X />
            </Button>
          </SheetClose>
        </div>

        <OwnerNavLinks
          className="flex-1 overflow-y-auto px-3 py-4"
          onNavigate={() => setOpen(false)}
        />
      </SheetContent>
    </Sheet>
  );
}
