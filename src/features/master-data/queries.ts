import 'server-only';

import { prisma } from '@/server/db';

export async function listVessels() {
  return prisma.vessel.findMany({
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      capacity: true,
      status: true,
      documentExpiryDate: true,
    },
  });
}

export async function getVesselById(id: string) {
  return prisma.vessel.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      capacity: true,
      status: true,
      documentExpiryDate: true,
      _count: { select: { voyages: true } },
    },
  });
}

export async function listRoutes() {
  return prisma.route.findMany({
    orderBy: [{ origin: 'asc' }, { destination: 'asc' }],
    select: {
      id: true,
      origin: true,
      destination: true,
      fare: true,
      _count: { select: { schedules: true } },
    },
  });
}

export async function getRouteById(id: string) {
  return prisma.route.findUnique({
    where: { id },
    select: {
      id: true,
      origin: true,
      destination: true,
      fare: true,
      _count: { select: { schedules: true } },
    },
  });
}

export async function listRouteOptions() {
  return prisma.route.findMany({
    orderBy: [{ origin: 'asc' }, { destination: 'asc' }],
    select: {
      id: true,
      origin: true,
      destination: true,
    },
  });
}

export async function listSchedules() {
  return prisma.schedule.findMany({
    orderBy: [{ voyageNumber: 'asc' }, { direction: 'asc' }, { departureTime: 'asc' }],
    select: {
      id: true,
      departureTime: true,
      voyageNumber: true,
      direction: true,
      route: {
        select: {
          origin: true,
          destination: true,
        },
      },
      _count: { select: { trips: true } },
    },
  });
}

export async function getScheduleById(id: string) {
  return prisma.schedule.findUnique({
    where: { id },
    select: {
      id: true,
      routeId: true,
      departureTime: true,
      voyageNumber: true,
      direction: true,
      _count: { select: { trips: true } },
    },
  });
}
