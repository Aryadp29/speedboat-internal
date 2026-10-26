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
            <p className="px-3 pt-5 pb-2 text-[0.65rem] font-semibold tracking-wider text-sidebar-foreground/40 uppercase">
              {group.label}
            </p>
          ) : null}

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
        </div>
      ))}
    </nav>
  );
}
