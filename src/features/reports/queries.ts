import 'server-only';

import { Prisma } from '@prisma/client';

import { prisma } from '@/server/db';

import type { ReportAttention, ReportRange } from './types';

const reportTripSelect = {
  id: true,
  date: true,
  passengerCount: true,
  voyage: {
    select: {
      id: true,
      voyageNumber: true,
      vessel: {
        select: {
          id: true,
          name: true,
          capacity: true,
        },
      },
      driver: {
        select: {
          name: true,
        },
      },
      _count: {
        select: {
          trips: true,
        },
      },
    },
  },
  expenses: {
    where: {
      voidedAt: null,
    },
    select: {
      type: true,
      amount: true,
    },
  },
  revenues: {
    select: {
      amount: true,
      source: true,
    },
  },
} satisfies Prisma.TripSelect;

const reportMaintenanceSelect = {
  id: true,
  date: true,
  serviceType: true,
  cost: true,
  vessel: {
    select: {
      id: true,
      name: true,
    },
  },
} satisfies Prisma.MaintenanceRecordSelect;

export interface ReportFilters extends ReportRange {
  vesselId?: string;
}

export type ReportTripRow = Prisma.TripGetPayload<{ select: typeof reportTripSelect }>;
export type ReportMaintenanceRow = Prisma.MaintenanceRecordGetPayload<{
  select: typeof reportMaintenanceSelect;
}>;

export interface ReportSourceData {
  trips: ReportTripRow[];
  maintenance: ReportMaintenanceRow[];
  attention: ReportAttention;
}

function buildTripScope(filters: ReportFilters): Prisma.TripWhereInput {
  return {
    date: {
      gte: filters.from,
      lte: filters.to,
    },
    ...(filters.vesselId
      ? {
          voyage: {
            vesselId: filters.vesselId,
          },
        }
      : {}),
  };
}

export async function listReportVessels() {
  return prisma.vessel.findMany({
    orderBy: {
      name: 'asc',
    },
    select: {
      id: true,
      name: true,
      status: true,
    },
  });
}

export async function getReportSourceData(filters: ReportFilters): Promise<ReportSourceData> {
  const tripScope = buildTripScope(filters);

  const [trips, maintenance, waitingReview, returned, incomplete] = await Promise.all([
    prisma.trip.findMany({
      where: {
        ...tripScope,
        verificationStatus: 'terverifikasi',
      },
      orderBy: [{ date: 'desc' }, { voyage: { voyageNumber: 'asc' } }, { createdAt: 'asc' }],
      select: reportTripSelect,
    }),
    prisma.maintenanceRecord.findMany({
      where: {
        date: {
          gte: filters.from,
          lte: filters.to,
        },
        ...(filters.vesselId ? { vesselId: filters.vesselId } : {}),
      },
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
      select: reportMaintenanceSelect,
    }),
    prisma.trip.count({
      where: {
        ...tripScope,
        verificationStatus: 'menunggu',
        completenessStatus: 'lengkap',
      },
    }),
    prisma.trip.count({
      where: {
        ...tripScope,
        verificationStatus: 'dikembalikan',
      },
    }),
    prisma.trip.count({
      where: {
        ...tripScope,
        verificationStatus: {
          not: 'dibatalkan',
        },
        completenessStatus: {
          not: 'lengkap',
        },
      },
    }),
  ]);

  return {
    trips,
    maintenance,
    attention: {
      verified: trips.length,
      waitingReview,
      returned,
      incomplete,
    },
  };
}
