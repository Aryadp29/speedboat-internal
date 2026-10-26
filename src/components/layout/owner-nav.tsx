'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Clock, LayoutDashboard, MapPin, Ship, Users } from 'lucide-react';

import { cn } from 'cn';

const primaryItems = [{ href: '/owner', label: 'Dasbor', icon: LayoutDashboard, exact: true }];

const masterDataItems = [
  { href: '/owner/users', label: 'Akun Pengguna', icon: Users },
  { href: '/owner/vessels', label: 'Kapal', icon: Ship },
  { href: '/owner/routes', label: 'Rute', icon: MapPin },
  { href: '/owner/schedules', label: 'Jadwal', icon: Clock },
];

function isActive(pathname: string, href: string, exact = false): boolean {
  return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

interface OwnerNavLinksProps {
  className?: string;
  onNavigate?: () => void;
}

export function OwnerNavLinks({ className, onNavigate }: OwnerNavLinksProps) {
  const pathname = usePathname();

  return (
    <nav aria-label="Navigasi utama" className={cn('space-y-1', className)}>
      {primaryItems.map((item) => {
        const Icon = item.icon;
        const active = isActive(pathname, item.href, item.exact);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            onClick={onNavigate}
            className={cn(
              'flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors',
              active
                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}

      <p className="px-3 pt-5 pb-2 text-[0.65rem] font-semibold tracking-wider text-sidebar-foreground/40 uppercase">
        Master data
      </p>

      {masterDataItems.map((item) => {
        const Icon = item.icon;
        const active = isActive(pathname, item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            onClick={onNavigate}
            className={cn(
              'flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors',
              active
                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
