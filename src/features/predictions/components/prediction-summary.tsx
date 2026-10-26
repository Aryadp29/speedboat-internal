import { Banknote, CalendarDays, Fuel, Gauge, Target, TriangleAlert, Users } from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';
import { cn } from 'cn';
import { formatDecimal, formatPercent, formatRupiah } from '@/lib/format';

import type { PredictionAccuracyMetrics, PredictionSummary } from '../types';

export function PredictionKpiCards({ summary }: { summary: PredictionSummary }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card size="sm" data-testid="prediction-kpi-passengers">
        <CardContent className="flex items-start gap-3 p-4">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Users className="size-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Prediksi penumpang</p>
            <p className="mt-1 text-xl font-semibold tabular-nums">
              {formatDecimal(summary.predictedPassengers)}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {summary.tripCount} trip dalam {summary.dayCount} hari
            </p>
          </div>
        </CardContent>
      </Card>

      <Card size="sm" data-testid="prediction-kpi-revenue">
        <CardContent className="flex items-start gap-3 p-4">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-success/10 text-success">
            <Banknote className="size-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Estimasi pendapatan</p>
            <p className="mt-1 truncate text-xl font-semibold tabular-nums">
              {summary.tripCount > 0 && summary.tripsWithoutFare === summary.tripCount
                ? '—'
                : formatRupiah(summary.estimatedRevenue)}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">Tarif rute saat ini</p>
          </div>
        </CardContent>
      </Card>

      <Card size="sm" data-testid="prediction-kpi-fuel">
        <CardContent className="flex items-start gap-3 p-4">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-warning/15 text-warning">
            <Fuel className="size-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Prediksi BBM</p>
            <p className="mt-1 text-xl font-semibold tabular-nums">
              {summary.tripCount > 0 && summary.tripsWithoutFuel === summary.tripCount
                ? '—'
                : `${formatDecimal(summary.predictedFuelLiters)} L`}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {summary.tripCount - summary.tripsWithoutFuel} trip punya dasar BBM
            </p>
          </div>
        </CardContent>
      </Card>

      <Card size="sm" data-testid="prediction-kpi-overcapacity">
        <CardContent className="flex items-start gap-3 p-4">
          <div
            className={cn(
              'flex size-9 shrink-0 items-center justify-center rounded-lg',
              summary.overCapacityCount > 0
                ? 'bg-destructive/10 text-destructive'
                : 'bg-success/10 text-success',
            )}
          >
            <TriangleAlert className="size-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Melebihi kapasitas</p>
            <p
              className={cn(
                'mt-1 text-xl font-semibold tabular-nums',
                summary.overCapacityCount > 0
                  ? 'text-destructive'
                  : summary.knownCapacityCount > 0
                    ? 'text-success'
                    : undefined,
              )}
            >
              {summary.knownCapacityCount > 0 ? summary.overCapacityCount : '—'}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {summary.knownCapacityCount > 0
                ? `${summary.knownCapacityCount} trip dengan kapal diketahui`
                : 'Belum ada kapal ditugaskan'}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function PredictionDetailStats({ summary }: { summary: PredictionSummary }) {
  const stats = [
    {
      label: 'Rata-rata penumpang/trip',
      value: formatDecimal(summary.averagePassengersPerTrip),
    },
    {
      label: 'Okupansi rata-rata',
      value: summary.occupancyPercent === null ? '—' : formatPercent(summary.occupancyPercent),
    },
    {
      label: 'Trip tanpa dasar BBM',
      value: formatDecimal(summary.tripsWithoutFuel),
    },
    {
      label: 'Trip tanpa tarif rute',
      value: formatDecimal(summary.tripsWithoutFare),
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

export function PredictionAccuracyStats({ accuracy }: { accuracy: PredictionAccuracyMetrics }) {
  const stats = [
    {
      label: 'Prediksi dibandingkan',
      value: formatDecimal(accuracy.comparedCount),
      icon: CalendarDays,
    },
    {
      label: 'Rata-rata selisih (MAE)',
      value: accuracy.mae === null ? '—' : `${formatDecimal(accuracy.mae)} penumpang`,
      icon: Target,
    },
    {
      label: 'Rata-rata galat (MAPE)',
      value: accuracy.mape === null ? '—' : formatPercent(accuracy.mape),
      icon: Gauge,
    },
  ];

  return (
    <dl className="grid gap-3 sm:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div key={stat.label} className="rounded-xl border bg-card p-4">
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Icon className="size-3.5" aria-hidden="true" />
              {stat.label}
            </dt>
            <dd className="mt-1.5 text-lg font-semibold tabular-nums">{stat.value}</dd>
          </div>
        );
      })}
    </dl>
  );
}
