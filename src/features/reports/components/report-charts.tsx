'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { formatDateOnlyLong, parseDateOnly } from '@/lib/date';
import { formatRupiah, formatRupiahCompact } from '@/lib/format';

import type { DailyReportPoint, ReportCostBreakdown } from '../types';

interface ChartTooltipEntry {
  color?: string;
  dataKey?: string | number;
  name?: string | number;
  value?: number | string;
  payload?: {
    label?: string;
    color?: string;
  };
}

interface ChartTooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: ChartTooltipEntry[];
}

function formatAxisDate(value: string): string {
  const [, month, day] = value.split('-');

  return `${day}/${month}`;
}

function formatTooltipDate(value: string): string {
  try {
    return formatDateOnlyLong(parseDateOnly(value));
  } catch {
    return value;
  }
}

function FinanceTooltip({ active, label, payload }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0 || typeof label !== 'string') {
    return null;
  }

  return (
    <div className="min-w-44 rounded-lg border bg-popover px-3 py-2.5 text-xs shadow-md">
      <p className="font-medium">{formatTooltipDate(label)}</p>
      <div className="mt-2 space-y-1.5">
        {payload.map((entry) => (
          <div key={String(entry.dataKey)} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: entry.color }}
                aria-hidden="true"
              />
              {entry.name}
            </span>
            <span className="font-medium tabular-nums">
              {formatRupiah(Number(entry.value ?? 0))}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CostTooltip({ active, payload }: ChartTooltipProps) {
  const entry = payload?.[0];

  if (!active || !entry) {
    return null;
  }

  const label = entry.payload?.label ?? String(entry.name ?? '');
  const color = entry.payload?.color ?? entry.color;

  return (
    <div className="rounded-lg border bg-popover px-3 py-2.5 text-xs shadow-md">
      <p className="flex items-center gap-1.5 font-medium">
        <span
          className="size-2 rounded-full"
          style={{ backgroundColor: color }}
          aria-hidden="true"
        />
        {label}
      </p>
      <p className="mt-1.5 tabular-nums">{formatRupiah(Number(entry.value ?? 0))}</p>
    </div>
  );
}

export function FinanceTrendChart({ data }: { data: DailyReportPoint[] }) {
  return (
    <div
      data-testid="finance-chart"
      role="img"
      aria-label="Grafik tren pendapatan dan total biaya harian"
    >
      <div className="mb-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-chart-1" aria-hidden="true" />
          Pendapatan
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-chart-4" aria-hidden="true" />
          Total biaya
        </span>
      </div>

      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 0 }} accessibilityLayer>
          <defs>
            <linearGradient id="report-revenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.28} />
              <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="report-expense" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--chart-4)" stopOpacity={0.2} />
              <stop offset="95%" stopColor="var(--chart-4)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            minTickGap={24}
            tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
            tickFormatter={formatAxisDate}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            width={70}
            tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
            tickFormatter={(value) => formatRupiahCompact(Number(value))}
          />
          <Tooltip cursor={{ stroke: 'var(--border)' }} content={<FinanceTooltip />} />
          <Area
            type="monotone"
            dataKey="revenue"
            name="Pendapatan"
            stroke="var(--chart-1)"
            strokeWidth={2}
            fill="url(#report-revenue)"
            dot={false}
            activeDot={{ r: 4 }}
          />
          <Area
            type="monotone"
            dataKey="totalExpense"
            name="Total biaya"
            stroke="var(--chart-4)"
            strokeWidth={2}
            fill="url(#report-expense)"
            dot={false}
            activeDot={{ r: 4 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

const COST_ITEMS = [
  { key: 'fuel', label: 'BBM', color: 'var(--chart-1)' },
  { key: 'other', label: 'Biaya lain', color: 'var(--chart-3)' },
  { key: 'maintenance', label: 'Perawatan', color: 'var(--chart-4)' },
] as const;

export function CostBreakdownChart({ data }: { data: ReportCostBreakdown }) {
  const items = COST_ITEMS.map((item) => ({
    ...item,
    value: data[item.key],
  }));
  const visibleItems = items.filter((item) => item.value > 0);

  if (visibleItems.length === 0) {
    return (
      <div className="flex h-52 items-center justify-center rounded-lg border border-dashed px-4 text-center text-xs text-muted-foreground">
        Belum ada biaya pada periode ini.
      </div>
    );
  }

  return (
    <div data-testid="cost-chart" role="img" aria-label="Grafik komposisi biaya operasional">
      <ResponsiveContainer width="100%" height={190}>
        <PieChart accessibilityLayer>
          <Pie
            data={visibleItems}
            dataKey="value"
            nameKey="label"
            innerRadius={54}
            outerRadius={78}
            paddingAngle={2}
            strokeWidth={0}
          >
            {visibleItems.map((item) => (
              <Cell key={item.key} fill={item.color} />
            ))}
          </Pie>
          <Tooltip content={<CostTooltip />} />
        </PieChart>
      </ResponsiveContainer>

      <ul className="mt-2 space-y-2" aria-label="Rincian komposisi biaya">
        {items.map((item) => (
          <li key={item.key} className="flex items-center justify-between gap-3 text-xs">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: item.color }}
                aria-hidden="true"
              />
              {item.label}
            </span>
            <span className="font-medium tabular-nums">{formatRupiah(item.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
