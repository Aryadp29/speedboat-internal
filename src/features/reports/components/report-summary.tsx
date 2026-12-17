import Link from 'next/link';
import {
  AlertTriangle,
  Banknote,
  ClipboardCheck,
  ReceiptText,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';
import { cn } from 'cn';
import { formatDecimal, formatPercent, formatRupiah } from '@/lib/format';

import type { ReportAttention, ReportSummary } from '../types';

interface ReportKpiCardsProps {
  summary: ReportSummary;
}

export function ReportKpiCards({ summary }: ReportKpiCardsProps) {
  const netIsPositive = summary.netEstimate >= 0;

  return (
    <div className="stagger-children grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card size="sm" data-testid="kpi-passengers">
        <CardContent className="flex items-start gap-3 p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15 ring-inset">
            <Users className="size-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Penumpang terverifikasi</p>
            <p className="mt-1 text-xl font-semibold tabular-nums">
              {formatDecimal(summary.passengerCount)}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {summary.operatingDayCount} hari operasi
            </p>
          </div>
        </CardContent>
      </Card>

      <Card size="sm" data-testid="kpi-revenue">
        <CardContent className="flex items-start gap-3 p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-success/10 text-success ring-1 ring-success/15 ring-inset">
            <Banknote className="size-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Estimasi pendapatan</p>
            <p className="mt-1 truncate text-xl font-semibold tabular-nums">
              {formatRupiah(summary.revenue)}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {summary.verifiedTripCount} trip terverifikasi
            </p>
          </div>
        </CardContent>
      </Card>

      <Card size="sm" data-testid="kpi-cost">
        <CardContent className="flex items-start gap-3 p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-warning/15 text-warning ring-1 ring-warning/20 ring-inset">
            <ReceiptText className="size-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Total biaya</p>
            <p className="mt-1 truncate text-xl font-semibold tabular-nums">
              {formatRupiah(summary.totalExpense)}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">BBM, biaya lain, perawatan</p>
          </div>
        </CardContent>
      </Card>

      <Card size="sm" data-testid="kpi-net">
        <CardContent className="flex items-start gap-3 p-4">
          <div
            className={cn(
              'flex size-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-current/15 ring-inset',
              netIsPositive ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive',
            )}
          >
            {netIsPositive ? (
              <TrendingUp className="size-4" aria-hidden="true" />
            ) : (
              <TrendingDown className="size-4" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Estimasi laba bersih</p>
            <p
              className={cn(
                'mt-1 truncate text-xl font-semibold tabular-nums',
                netIsPositive ? 'text-success' : 'text-destructive',
              )}
            >
              {formatRupiah(summary.netEstimate)}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">Setelah seluruh biaya</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function ReportDetailStats({ summary }: ReportKpiCardsProps) {
  const stats = [
    { label: 'Hari operasi', value: formatDecimal(summary.operatingDayCount) },
    { label: 'Pelayaran terverifikasi', value: formatDecimal(summary.verifiedVoyageCount) },
    {
      label: 'Rata-rata penumpang/trip',
      value: formatDecimal(summary.averagePassengersPerTrip),
    },
    {
      label: 'Okupansi rata-rata',
      value: summary.occupancyPercent === null ? '—' : formatPercent(summary.occupancyPercent),
    },
  ];

  return (
    <dl className="grid gap-3 rounded-xl border bg-muted/30 p-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label}>
          <dt className="text-xs text-muted-foreground">{stat.label}</dt>
          <dd className="mt-1 text-sm font-semibold tabular-nums">{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}

const ATTENTION_ITEMS = [
  {
    key: 'waitingReview',
    label: 'Menunggu verifikasi',
    description: 'Laporan lengkap yang belum diperiksa.',
    href: '/owner/verifications',
    icon: ClipboardCheck,
    tone: 'text-warning',
    background: 'bg-warning/15',
  },
  {
    key: 'returned',
    label: 'Dikembalikan',
    description: 'Menunggu perbaikan Sopir atau ABK.',
    href: '/owner/voyages',
    icon: AlertTriangle,
    tone: 'text-destructive',
    background: 'bg-destructive/10',
  },
  {
    key: 'incomplete',
    label: 'Belum lengkap',
    description: 'Laporan Sopir atau ABK belum selesai.',
    href: '/owner/voyages',
    icon: Users,
    tone: 'text-primary',
    background: 'bg-primary/10',
  },
] as const;

export function ReportAttentionCards({ attention }: { attention: ReportAttention }) {
  return (
    <div className="stagger-children grid gap-3 sm:grid-cols-3">
      {ATTENTION_ITEMS.map((item) => {
        const Icon = item.icon;
        const count = attention[item.key];

        return (
          <Link
            key={item.key}
            href={item.href}
            className="hover-lift group rounded-2xl bg-card p-4 ring-1 ring-foreground/10 transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex items-start gap-3">
              <div
                className={cn(
                  'flex size-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-current/15 ring-inset transition-transform duration-200 group-hover:scale-105',
                  item.background,
                  item.tone,
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xl font-semibold tabular-nums">{count}</p>
                <p className="text-sm font-medium">{item.label}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
