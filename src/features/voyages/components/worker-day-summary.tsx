import { AlertTriangle, Ban, ClipboardCheck, PenLine, Ship } from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';

import { workerPartnerLabel, type WorkerDaySummary, type WorkerRole } from '../dashboard';

const TONE_CLASSES = {
  primary: 'bg-primary/10 text-primary',
  warning: 'bg-warning/15 text-warning',
  destructive: 'bg-destructive/10 text-destructive',
  success: 'bg-success/10 text-success',
} as const;

interface WorkerDaySummaryCardsProps {
  summary: WorkerDaySummary;
  voyageCount: number;
  role: WorkerRole;
}

export function WorkerDaySummaryCards({ summary, voyageCount, role }: WorkerDaySummaryCardsProps) {
  const partner = workerPartnerLabel(role);
  const items = [
    {
      key: 'tripCount',
      label: 'Leg hari ini',
      value: summary.tripCount,
      hint: `${voyageCount} pelayaran`,
      icon: Ship,
      tone: 'primary' as const,
    },
    {
      key: 'needsInput',
      label: 'Perlu diisi',
      value: summary.needsInput,
      hint: 'Belum ada laporan Anda',
      icon: PenLine,
      tone: 'warning' as const,
    },
    {
      key: 'waitingPartner',
      label: `Menunggu ${partner}`,
      value: summary.waitingPartner,
      hint: 'Bagian Anda sudah diisi',
      icon: ClipboardCheck,
      tone: 'success' as const,
    },
    {
      key: 'returned',
      label: 'Dikembalikan',
      value: summary.returned,
      hint: 'Perlu diperbaiki',
      icon: AlertTriangle,
      tone: 'destructive' as const,
    },
    ...(summary.cancelled > 0
      ? [
          {
            key: 'cancelled',
            label: 'Dibatalkan',
            value: summary.cancelled,
            hint: 'Tidak beroperasi',
            icon: Ban,
            tone: 'destructive' as const,
          },
        ]
      : []),
  ];

  return (
    <div className="stagger-children grid grid-cols-2 gap-3">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <Card key={item.key} size="sm" data-testid={`worker-kpi-${item.key}`}>
            <CardContent className="flex items-start gap-2.5 p-3.5">
              <div
                className={`flex size-9 shrink-0 items-center justify-center rounded-xl ring-1 ring-current/15 ring-inset ${TONE_CLASSES[item.tone]}`}
              >
                <Icon className="size-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className="mt-0.5 text-lg font-semibold tabular-nums">{item.value}</p>
                <p className="text-[11px] leading-tight text-muted-foreground">{item.hint}</p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
