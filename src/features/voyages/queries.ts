import 'server-only';

import { Prisma } from '@prisma/client';

import { prisma } from '@/server/db';

export const voyageDetailSelect = {
  id: true,
  date: true,
  voyageNumber: true,
  vessel: {
    select: {
      id: true,
      name: true,
      capacity: true,
      status: true,
      documentExpiryDate: true,
    },
  },
  driver: {
    select: {
      id: true,
      name: true,
      username: true,
    },
  },
  crew: {
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      userId: true,
      isRecorder: true,
      user: {
        select: {
          id: true,
          name: true,
          username: true,
          active: true,
        },
      },
    },
  },
  trips: {
    orderBy: [{ schedule: { departureTime: 'asc' } }],
    select: {
      id: true,
      date: true,
      actualDeparture: true,
      actualArrival: true,
      issueNotes: true,
      driverFilledAt: true,
      passengerCount: true,
      crewFilledAt: true,
      completenessStatus: true,
      verificationStatus: true,
      verificationNotes: true,
      verifiedAt: true,
      cancellationReason: true,
      cancelledAt: true,
      schedule: {
        select: {
          id: true,
          departureTime: true,
          direction: true,
          route: {
            select: {
              origin: true,
              destination: true,
              fare: true,
            },
          },
        },
      },
      driverFilledBy: {
        select: {
          name: true,
        },
      },
      crewFilledBy: {
        select: {
          name: true,
        },
      },
      verifiedBy: {
        select: {
          name: true,
        },
      },
      cancelledBy: {
        select: {
          name: true,
        },
      },
      expenses: {
        where: { voidedAt: null },
        orderBy: { createdAt: 'asc' },
        select: {
          id: true,
          type: true,
          liters: true,
          amount: true,
          description: true,
          receiptPhotoPath: true,
          createdAt: true,
          createdBy: {
            select: {
              name: true,
            },
          },
        },
      },
      _count: {
        select: {
          expenses: true,
          revenues: true,
        },
      },
    },
  },
} satisfies Prisma.VoyageSelect;

export async function listVoyagesByDate(date: Date) {
  return prisma.voyage.findMany({
    where: { date },
    orderBy: { voyageNumber: 'asc' },
    select: voyageDetailSelect,
  });
}

export async function getVoyageById(id: string) {
  return prisma.voyage.findUnique({
    where: { id },
    select: voyageDetailSelect,
  });
}

export async function listDriverVoyagesForDate(driverId: string, date: Date) {
  return prisma.voyage.findMany({
    where: { driverId, date },
    orderBy: { voyageNumber: 'asc' },
    select: voyageDetailSelect,
  });
}

export async function getDriverVoyageById(id: string, driverId: string) {
  return prisma.voyage.findFirst({
    where: { id, driverId },
    select: voyageDetailSelect,
  });
}

export async function listCrewVoyagesForDate(userId: string, date: Date) {
  return prisma.voyage.findMany({
    where: {
      date,
      crew: {
        some: { userId },
      },
    },
    orderBy: { voyageNumber: 'asc' },
    select: voyageDetailSelect,
  });
}

export async function getCrewVoyageById(id: string, userId: string) {
  return prisma.voyage.findFirst({
    where: {
      id,
      crew: {
        some: { userId },
      },
    },
    select: voyageDetailSelect,
  });
}

export async function listVoyageAssignmentOptions() {
  const [vessels, drivers, crewMembers] = await Promise.all([
    prisma.vessel.findMany({
      where: { status: 'aktif' },
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        capacity: true,
      },
    }),
    prisma.user.findMany({
      where: { role: 'sopir', active: true },
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        username: true,
      },
    }),
    prisma.user.findMany({
      where: { role: 'abk', active: true },
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        username: true,
      },
    }),
  ]);

  return { vessels, drivers, crewMembers };
}
