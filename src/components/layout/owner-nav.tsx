'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  CalendarDays,
  ChartLine,
  ChartSpline,
  ClipboardCheck,
  Clock,
  LayoutDashboard,
  MapPin,
  Ship,
  Users,
  Wrench,
} from 'lucide-react';

import { cn } from 'cn';

const navGroups = [
  {
    label: null,
    items: [{ href: '/owner', label: 'Dasbor', icon: LayoutDashboard, exact: true }],
  },
  {
    label: 'Operasional',
    items: [
      { href: '/owner/voyages', label: 'Pelayaran', icon: CalendarDays },
      { href: '/owner/verifications', label: 'Verifikasi', icon: ClipboardCheck },
      { href: '/owner/maintenance', label: 'Perawatan', icon: Wrench },
      { href: '/owner/reports', label: 'Laporan', icon: ChartLine },
      { href: '/owner/predictions', label: 'Prediksi', icon: ChartSpline },
    ],
  },
  {
    label: 'Master data',
    items: [
      { href: '/owner/users', label: 'Akun Pengguna', icon: Users },
      { href: '/owner/vessels', label: 'Kapal', icon: Ship },
      { href: '/owner/routes', label: 'Rute', icon: MapPin },
      { href: '/owner/schedules', label: 'Jadwal', icon: Clock },
    ],
  },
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
      {navGroups.map((group) => (
        <div key={group.label ?? 'utama'}>
          {group.label ? (
            <p className="px-3 pt-5 pb-2 text-[0.65rem] font-semibold tracking-[0.14em] text-sidebar-foreground/40 uppercase">
              {group.label}
            </p>
          ) : null}

          <div className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isActive(pathname, item.href, 'exact' in item && item.exact);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={onNavigate}
                  className={cn(
                    'group relative flex h-10 items-center gap-2.5 rounded-lg px-3 text-sm font-medium transition-all duration-200 ease-out',
                    active
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground shadow-sm'
                      : 'text-sidebar-foreground/70 hover:translate-x-0.5 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-1/2 left-0 h-5 w-1 -translate-y-1/2 rounded-r-full bg-sidebar-primary transition-all duration-200',
                      active ? 'scale-y-100 opacity-100' : 'scale-y-0 opacity-0',
                    )}
                    aria-hidden="true"
                  />
                  <Icon
                    className={cn(
                      'size-4 transition-transform duration-200',
                      active ? 'scale-105' : 'group-hover:scale-110',
                    )}
                    aria-hidden="true"
                  />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
