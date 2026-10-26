import { describe, expect, it } from 'vitest';

import {
  buildDailySeries,
  buildReportResult,
  buildReportSummary,
  buildVesselSummaries,
  buildVoyageSummaries,
  getCurrentMonthRange,
  getDefaultReportRange,
  getPreviousMonthRange,
} from '@/features/reports/rules';
import type { ReportMaintenanceRecord, ReportTrip } from '@/features/reports/types';
import { formatDateOnly, parseDateOnly } from '@/lib/date';

const vesselA = { id: 'vessel-a', name: 'Kapal A', capacity: 32 };
const vesselB = { id: 'vessel-b', name: 'Kapal B', capacity: 20 };
const vesselC = { id: 'vessel-c', name: 'Kapal C' };

const tripA: ReportTrip = {
  id: 'trip-a',
  date: parseDateOnly('2026-10-01'),
  passengerCount: 20,
  voyage: {
    id: 'voyage-a',
    voyageNumber: 1,
    vessel: vesselA,
    driver: { name: 'Sopir A' },
    _count: { trips: 2 },
  },
  expenses: [
    { type: 'bbm', amount: 1_000 },
    { type: 'lainnya', amount: 100 },
  ],
  revenues: [{ amount: 2_000, source: 'penumpang' }],
};

const tripB: ReportTrip = {
  id: 'trip-b',
  date: parseDateOnly('2026-10-02'),
  passengerCount: 15,
  voyage: {
    id: 'voyage-b',
    voyageNumber: 2,
    vessel: vesselB,
    driver: { name: 'Sopir B' },
    _count: { trips: 2 },
  },
  expenses: [{ type: 'bbm', amount: 500 }],
  revenues: [{ amount: 1_500, source: 'penumpang' }],
};

const maintenance: ReportMaintenanceRecord[] = [
  {
    id: 'maintenance-a',
    date: parseDateOnly('2026-10-02'),
    serviceType: 'Servis mesin',
    cost: 250,
    vessel: vesselA,
  },
  {
    id: 'maintenance-b',
    date: parseDateOnly('2026-09-30'),
    serviceType: 'Ganti tali',
    cost: 50,
    vessel: vesselC,
  },
];

describe('report summary', () => {
  it('combines verified trips and maintenance costs', () => {
    const summary = buildReportSummary([tripA, tripB], maintenance);

    expect(summary).toEqual({
      passengerCount: 35,
      revenue: 3_500,
      verifiedTripCount: 2,
      verifiedVoyageCount: 2,
      operatingDayCount: 2,
      fuelCost: 1_500,
      otherExpenseCost: 100,
      maintenanceCost: 300,
      operatingExpense: 1_600,
      totalExpense: 1_900,
      netEstimate: 1_600,
      averagePassengersPerTrip: 17.5,
      occupancyPercent: 67.31,
      tripsWithoutRevenue: 0,
    });
  });

  it('counts trips without revenue and returns no occupancy when capacity is unknown', () => {
    const tripWithoutVessel: ReportTrip = {
      ...tripA,
      id: 'trip-c',
      passengerCount: 5,
      voyage: {
        ...tripA.voyage,
        id: 'voyage-c',
        vessel: null,
      },
      revenues: [],
    };

    const summary = buildReportSummary([tripWithoutVessel], []);

    expect(summary.tripsWithoutRevenue).toBe(1);
    expect(summary.occupancyPercent).toBeNull();
  });
});

describe('report series', () => {
  it('fills every date in the range, including dates with no activity', () => {
    const range = {
      from: parseDateOnly('2026-09-30'),
      to: parseDateOnly('2026-10-02'),
    };
    const daily = buildDailySeries(range, [tripA, tripB], maintenance);

    expect(daily.map((point) => formatDateOnly(parseDateOnly(point.date)))).toEqual([
      '2026-09-30',
      '2026-10-01',
      '2026-10-02',
    ]);
    expect(daily[0]).toMatchObject({
      passengers: 0,
      revenue: 0,
      totalExpense: 50,
      maintenanceCost: 50,
    });
    expect(daily[1]).toMatchObject({
      passengers: 20,
      revenue: 2_000,
      operatingExpense: 1_100,
      totalExpense: 1_100,
    });
    expect(daily[2]).toMatchObject({
      passengers: 15,
      revenue: 1_500,
      operatingExpense: 500,
      maintenanceCost: 250,
      totalExpense: 750,
    });
  });

  it('returns an empty series for a reversed range', () => {
    expect(
      buildDailySeries(
        { from: parseDateOnly('2026-10-02'), to: parseDateOnly('2026-10-01') },
        [],
        [],
      ),
    ).toEqual([]);
  });
});

describe('report breakdowns', () => {
  it('groups costs and revenue by vessel, including maintenance-only vessels', () => {
    const vessels = buildVesselSummaries([tripA, tripB], maintenance);
    const kapalA = vessels.find((vessel) => vessel.vesselId === vesselA.id);
    const kapalC = vessels.find((vessel) => vessel.vesselId === vesselC.id);

    expect(vessels.map((vessel) => vessel.vesselName)).toEqual(['Kapal A', 'Kapal B', 'Kapal C']);
    expect(kapalA).toMatchObject({
      tripCount: 1,
      passengerCount: 20,
      revenue: 2_000,
      fuelCost: 1_000,
      otherExpenseCost: 100,
      maintenanceCost: 250,
      totalExpense: 1_350,
      netEstimate: 650,
      occupancyPercent: 62.5,
    });
    expect(kapalC).toMatchObject({
      tripCount: 0,
      maintenanceCost: 50,
      netEstimate: -50,
      occupancyPercent: null,
    });
  });

  it('groups verified trips by voyage and shows partially verified voyages', () => {
    const voyages = buildVoyageSummaries([tripA, tripB]);

    expect(voyages).toHaveLength(2);
    expect(voyages[0]).toMatchObject({
      voyageId: 'voyage-b',
      verifiedTripCount: 1,
      totalTripCount: 2,
      passengerCount: 15,
      revenue: 1_500,
      operatingExpense: 500,
      netEstimate: 1_000,
    });
    expect(voyages[1]).toMatchObject({
      voyageId: 'voyage-a',
      verifiedTripCount: 1,
      totalTripCount: 2,
      netEstimate: 900,
    });
  });
});

describe('report range helpers', () => {
  const today = parseDateOnly('2026-10-26');

  it('builds an inclusive default range', () => {
    const range = getDefaultReportRange(today, 30);

    expect(formatDateOnly(range.from)).toBe('2026-09-27');
    expect(formatDateOnly(range.to)).toBe('2026-10-26');
  });

  it('builds the current and previous month ranges', () => {
    expect(formatDateOnly(getCurrentMonthRange(today).from)).toBe('2026-10-01');
    expect(formatDateOnly(getPreviousMonthRange(today).from)).toBe('2026-09-01');
    expect(formatDateOnly(getPreviousMonthRange(today).to)).toBe('2026-09-30');

    const january = parseDateOnly('2026-01-15');
    const previous = getPreviousMonthRange(january);

    expect(formatDateOnly(previous.from)).toBe('2025-12-01');
    expect(formatDateOnly(previous.to)).toBe('2025-12-31');
  });

  it('rejects invalid day counts', () => {
    expect(() => getDefaultReportRange(today, 0)).toThrow(RangeError);
    expect(() => getDefaultReportRange(today, 1.5)).toThrow(RangeError);
  });
});

describe('report result', () => {
  it('assembles summary, charts, vessel rows, voyage rows, and maintenance rows', () => {
    const result = buildReportResult(
      { from: parseDateOnly('2026-09-30'), to: parseDateOnly('2026-10-02') },
      [tripA, tripB],
      maintenance,
    );

    expect(result.daily).toHaveLength(3);
    expect(result.vessels).toHaveLength(3);
    expect(result.voyages).toHaveLength(2);
    expect(result.maintenance.map((item) => item.id)).toEqual(['maintenance-a', 'maintenance-b']);
    expect(result.summary.netEstimate).toBe(1_600);
  });
});
