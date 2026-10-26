import { addDays, formatDateOnly } from '@/lib/date';

import type {
  DailyReportPoint,
  ReportCostBreakdown,
  ReportMaintenanceItem,
  ReportMaintenanceRecord,
  ReportRange,
  ReportResult,
  ReportSummary,
  ReportTrip,
  VesselReportSummary,
  VoyageReportSummary,
} from './types';

function round(value: number, fractionDigits: number): number {
  const factor = 10 ** fractionDigits;

  return Math.round((value + Number.EPSILON) * factor) / factor;
}

/**
 * Reports only receive verified trips. Maintenance costs are added from their
 * own records because they are not attached to a trip in every case.
 */
export function buildReportSummary(
  trips: ReportTrip[],
  maintenance: ReportMaintenanceRecord[],
): ReportSummary {
  let passengerCount = 0;
  let revenue = 0;
  let fuelCost = 0;
  let otherExpenseCost = 0;
  let capacityTotal = 0;
  let capacityKnown = true;
  let tripsWithoutRevenue = 0;

  const voyageIds = new Set<string>();
  const operatingDays = new Set<string>();

  for (const trip of trips) {
    passengerCount += trip.passengerCount ?? 0;
    revenue += trip.revenues.reduce((total, row) => total + row.amount, 0);
    voyageIds.add(trip.voyage.id);
    operatingDays.add(formatDateOnly(trip.date));

    if (trip.voyage.vessel) {
      capacityTotal += trip.voyage.vessel.capacity;
    } else {
      capacityKnown = false;
    }

    if (trip.revenues.length === 0) {
      tripsWithoutRevenue += 1;
    }

    for (const expense of trip.expenses) {
      if (expense.type === 'bbm') {
        fuelCost += expense.amount;
      } else {
        otherExpenseCost += expense.amount;
      }
    }
  }

  const maintenanceCost = maintenance.reduce((total, record) => total + record.cost, 0);
  const operatingExpense = fuelCost + otherExpenseCost;
  const totalExpense = operatingExpense + maintenanceCost;
  const tripCount = trips.length;

  return {
    passengerCount,
    revenue,
    verifiedTripCount: tripCount,
    verifiedVoyageCount: voyageIds.size,
    operatingDayCount: operatingDays.size,
    fuelCost,
    otherExpenseCost,
    maintenanceCost,
    operatingExpense,
    totalExpense,
    netEstimate: revenue - totalExpense,
    averagePassengersPerTrip: tripCount > 0 ? round(passengerCount / tripCount, 2) : 0,
    occupancyPercent:
      capacityKnown && capacityTotal > 0 ? round((passengerCount / capacityTotal) * 100, 2) : null,
    tripsWithoutRevenue,
  };
}

export function buildCostBreakdown(summary: ReportSummary): ReportCostBreakdown {
  return {
    fuel: summary.fuelCost,
    other: summary.otherExpenseCost,
    maintenance: summary.maintenanceCost,
    total: summary.totalExpense,
  };
}

export function buildDailySeries(
  range: ReportRange,
  trips: ReportTrip[],
  maintenance: ReportMaintenanceRecord[],
): DailyReportPoint[] {
  if (range.from.getTime() > range.to.getTime()) {
    return [];
  }

  const points = new Map<string, DailyReportPoint>();

  for (
    let cursor = range.from;
    cursor.getTime() <= range.to.getTime();
    cursor = addDays(cursor, 1)
  ) {
    const date = formatDateOnly(cursor);

    points.set(date, {
      date,
      passengers: 0,
      revenue: 0,
      operatingExpense: 0,
      maintenanceCost: 0,
      totalExpense: 0,
    });
  }

  for (const trip of trips) {
    const point = points.get(formatDateOnly(trip.date));

    if (!point) {
      continue;
    }

    point.passengers += trip.passengerCount ?? 0;
    point.revenue += trip.revenues.reduce((total, row) => total + row.amount, 0);

    for (const expense of trip.expenses) {
      point.operatingExpense += expense.amount;
    }
  }

  for (const record of maintenance) {
    const point = points.get(formatDateOnly(record.date));

    if (!point) {
      continue;
    }

    point.maintenanceCost += record.cost;
  }

  for (const point of points.values()) {
    point.totalExpense = point.operatingExpense + point.maintenanceCost;
  }

  return Array.from(points.values());
}

interface VesselAccumulator {
  row: VesselReportSummary;
  capacity: number;
  capacityKnown: boolean;
}

export function buildVesselSummaries(
  trips: ReportTrip[],
  maintenance: ReportMaintenanceRecord[],
): VesselReportSummary[] {
  const vessels = new Map<string, VesselAccumulator>();

  function ensureVessel(vessel: { id: string; name: string; capacity: number } | null) {
    const key = vessel?.id ?? 'tanpa-kapal';
    const existing = vessels.get(key);

    if (existing) {
      return existing;
    }

    const accumulator: VesselAccumulator = {
      row: {
        vesselId: key,
        vesselName: vessel?.name ?? 'Tanpa kapal',
        tripCount: 0,
        passengerCount: 0,
        revenue: 0,
        fuelCost: 0,
        otherExpenseCost: 0,
        maintenanceCost: 0,
        totalExpense: 0,
        netEstimate: 0,
        occupancyPercent: null,
      },
      capacity: 0,
      capacityKnown: Boolean(vessel),
    };

    vessels.set(key, accumulator);

    return accumulator;
  }

  for (const trip of trips) {
    const accumulator = ensureVessel(trip.voyage.vessel);
    const row = accumulator.row;

    accumulator.capacity += trip.voyage.vessel?.capacity ?? 0;
    row.tripCount += 1;
    row.passengerCount += trip.passengerCount ?? 0;
    row.revenue += trip.revenues.reduce((total, revenue) => total + revenue.amount, 0);

    for (const expense of trip.expenses) {
      if (expense.type === 'bbm') {
        row.fuelCost += expense.amount;
      } else {
        row.otherExpenseCost += expense.amount;
      }
    }
  }

  for (const record of maintenance) {
    const accumulator = ensureVessel({
      id: record.vessel.id,
      name: record.vessel.name,
      capacity: 0,
    });

    accumulator.row.maintenanceCost += record.cost;
  }

  return Array.from(vessels.values())
    .map(({ row, capacity, capacityKnown }) => {
      const totalExpense = row.fuelCost + row.otherExpenseCost + row.maintenanceCost;

      return {
        ...row,
        totalExpense,
        netEstimate: row.revenue - totalExpense,
        occupancyPercent:
          capacityKnown && capacity > 0 ? round((row.passengerCount / capacity) * 100, 2) : null,
      };
    })
    .sort(
      (left, right) =>
        right.revenue - left.revenue || left.vesselName.localeCompare(right.vesselName, 'id'),
    );
}

export function buildVoyageSummaries(trips: ReportTrip[]): VoyageReportSummary[] {
  const voyages = new Map<string, VoyageReportSummary>();

  for (const trip of trips) {
    const existing = voyages.get(trip.voyage.id);

    if (!existing) {
      voyages.set(trip.voyage.id, {
        voyageId: trip.voyage.id,
        date: trip.date,
        voyageNumber: trip.voyage.voyageNumber,
        vesselName: trip.voyage.vessel?.name ?? null,
        driverName: trip.voyage.driver?.name ?? null,
        verifiedTripCount: 1,
        totalTripCount: trip.voyage._count.trips,
        passengerCount: trip.passengerCount ?? 0,
        revenue: trip.revenues.reduce((total, revenue) => total + revenue.amount, 0),
        operatingExpense: trip.expenses.reduce((total, expense) => total + expense.amount, 0),
        netEstimate: 0,
      });
      continue;
    }

    existing.verifiedTripCount += 1;
    existing.passengerCount += trip.passengerCount ?? 0;
    existing.revenue += trip.revenues.reduce((total, revenue) => total + revenue.amount, 0);
    existing.operatingExpense += trip.expenses.reduce(
      (total, expense) => total + expense.amount,
      0,
    );
  }

  return Array.from(voyages.values())
    .map((voyage) => ({
      ...voyage,
      netEstimate: voyage.revenue - voyage.operatingExpense,
    }))
    .sort(
      (left, right) =>
        right.date.getTime() - left.date.getTime() || left.voyageNumber - right.voyageNumber,
    );
}

export function buildMaintenanceItems(
  maintenance: ReportMaintenanceRecord[],
): ReportMaintenanceItem[] {
  return maintenance
    .map((record) => ({
      id: record.id,
      date: record.date,
      serviceType: record.serviceType,
      cost: record.cost,
      vesselId: record.vessel.id,
      vesselName: record.vessel.name,
    }))
    .sort(
      (left, right) =>
        right.date.getTime() - left.date.getTime() ||
        left.serviceType.localeCompare(right.serviceType),
    );
}

export function buildReportResult(
  range: ReportRange,
  trips: ReportTrip[],
  maintenance: ReportMaintenanceRecord[],
): ReportResult {
  const summary = buildReportSummary(trips, maintenance);

  return {
    summary,
    costBreakdown: buildCostBreakdown(summary),
    daily: buildDailySeries(range, trips, maintenance),
    vessels: buildVesselSummaries(trips, maintenance),
    voyages: buildVoyageSummaries(trips),
    maintenance: buildMaintenanceItems(maintenance),
  };
}

export function getDefaultReportRange(today: Date, days = 30): ReportRange {
  if (!Number.isInteger(days) || days < 1) {
    throw new RangeError('Jumlah hari laporan harus bilangan bulat positif');
  }

  return {
    from: addDays(today, -(days - 1)),
    to: today,
  };
}

export function getCurrentMonthRange(today: Date): ReportRange {
  return {
    from: new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1)),
    to: today,
  };
}

export function getPreviousMonthRange(today: Date): ReportRange {
  const firstDayOfCurrentMonth = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));
  const lastDayOfPreviousMonth = addDays(firstDayOfCurrentMonth, -1);

  return {
    from: new Date(
      Date.UTC(lastDayOfPreviousMonth.getUTCFullYear(), lastDayOfPreviousMonth.getUTCMonth(), 1),
    ),
    to: lastDayOfPreviousMonth,
  };
}
