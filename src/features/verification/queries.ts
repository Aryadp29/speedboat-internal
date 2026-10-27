import 'server-only';

import { Prisma } from '@prisma/client';

import { prisma } from '@/server/db';

const verificationQueueSelect = {
  id: true,
  date: true,
  passengerCount: true,
  driverFilledAt: true,
  crewFilledAt: true,
  completenessStatus: true,
  verificationStatus: true,
  schedule: {
    select: {
      direction: true,
      departureTime: true,
      route: {
        select: {
          origin: true,
          destination: true,
        },
      },
    },
  },
  voyage: {
    select: {
      id: true,
      voyageNumber: true,
      vessel: {
        select: {
          name: true,
        },
      },
      driver: {
        select: {
          name: true,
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
} satisfies Prisma.TripSelect;

export async function listTripsAwaitingVerification() {
  return prisma.trip.findMany({
    where: {
      verificationStatus: 'menunggu',
      // Laporan yang sudah diisi langsung terlihat Owner, meskipun pasangannya
      // belum lengkap. Verifikasi tetap menunggu kedua laporan.
      OR: [{ driverFilledAt: { not: null } }, { crewFilledAt: { not: null } }],
    },
    orderBy: [
      { date: 'asc' },
      { voyage: { voyageNumber: 'asc' } },
      { schedule: { departureTime: 'asc' } },
    ],
    select: verificationQueueSelect,
  });
}
