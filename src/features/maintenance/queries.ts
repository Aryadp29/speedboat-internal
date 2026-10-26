import 'server-only';

import { Prisma } from '@prisma/client';

import { prisma } from '@/server/db';

const maintenanceSelect = {
  id: true,
  vesselId: true,
  date: true,
  serviceType: true,
  cost: true,
  description: true,
  sourceTripId: true,
  createdAt: true,
  updatedAt: true,
  vessel: {
    select: {
      id: true,
      name: true,
      status: true,
    },
  },
  sourceTrip: {
    select: {
      id: true,
      date: true,
      issueNotes: true,
      voyage: {
        select: {
          id: true,
          voyageNumber: true,
          vessel: {
            select: {
              name: true,
            },
          },
        },
      },
      schedule: {
        select: {
          direction: true,
          route: {
            select: {
              origin: true,
              destination: true,
            },
          },
        },
      },
    },
  },
} satisfies Prisma.MaintenanceRecordSelect;

const tripSourceSelect = {
  id: true,
  date: true,
  issueNotes: true,
  voyage: {
    select: {
      id: true,
      voyageNumber: true,
      vesselId: true,
      vessel: {
        select: {
          name: true,
        },
      },
    },
  },
  schedule: {
    select: {
      direction: true,
      route: {
        select: {
          origin: true,
          destination: true,
        },
      },
    },
  },
} satisfies Prisma.TripSelect;

export interface MaintenanceFilters {
  vesselId?: string;
  from?: Date;
  to?: Date;
}

export async function listMaintenanceRecords(filters: MaintenanceFilters = {}) {
  const where: Prisma.MaintenanceRecordWhereInput = {};

  if (filters.vesselId) {
    where.vesselId = filters.vesselId;
  }

  if (filters.from || filters.to) {
    where.date = {
      ...(filters.from ? { gte: filters.from } : {}),
      ...(filters.to ? { lte: filters.to } : {}),
    };
  }

  return prisma.maintenanceRecord.findMany({
    where,
    orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    select: maintenanceSelect,
  });
}

export async function getMaintenanceRecordById(id: string) {
  return prisma.maintenanceRecord.findUnique({
    where: { id },
    select: maintenanceSelect,
  });
}

export async function getMaintenanceTripSource(tripId: string) {
  return prisma.trip.findUnique({
    where: { id: tripId },
    select: tripSourceSelect,
  });
}

export async function listMaintenanceRecordsForVoyage(voyageId: string) {
  return prisma.maintenanceRecord.findMany({
    where: {
      sourceTrip: {
        is: { voyageId },
      },
    },
    orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    select: {
      id: true,
      sourceTripId: true,
      date: true,
      serviceType: true,
      cost: true,
    },
  });
}

export type MaintenanceRecordWithRelations = Prisma.MaintenanceRecordGetPayload<{
  select: typeof maintenanceSelect;
}>;
