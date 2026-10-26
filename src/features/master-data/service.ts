import 'server-only';

import { parseDateOnly } from '@/lib/date';
import { serviceFailure, serviceSuccess, type ServiceResult } from '@/lib/service-result';
import { prisma } from '@/server/db';
import { isRecordNotFoundError, isUniqueConstraintError } from '@/server/prisma-errors';

import type {
  CreateRouteInput,
  CreateScheduleInput,
  CreateVesselInput,
  UpdateRouteInput,
  UpdateScheduleInput,
  UpdateVesselInput,
} from './schemas';

type SavedRecord = { id: string };

export async function createVessel(input: CreateVesselInput): Promise<ServiceResult<SavedRecord>> {
  try {
    const vessel = await prisma.vessel.create({
      data: {
        name: input.name,
        capacity: input.capacity,
        status: input.status,
        documentExpiryDate: parseDateOnly(input.documentExpiryDate),
      },
      select: { id: true },
    });

    return serviceSuccess(vessel);
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return serviceFailure('Nama kapal sudah digunakan.', 'name');
    }

    throw error;
  }
}

export async function updateVessel(input: UpdateVesselInput): Promise<ServiceResult<SavedRecord>> {
  try {
    const vessel = await prisma.vessel.update({
      where: { id: input.id },
      data: {
        name: input.name,
        capacity: input.capacity,
        status: input.status,
        documentExpiryDate: parseDateOnly(input.documentExpiryDate),
      },
      select: { id: true },
    });

    return serviceSuccess(vessel);
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return serviceFailure('Nama kapal sudah digunakan.', 'name');
    }

    if (isRecordNotFoundError(error)) {
      return serviceFailure('Kapal tidak ditemukan.');
    }

    throw error;
  }
}

export async function createRoute(input: CreateRouteInput): Promise<ServiceResult<SavedRecord>> {
  try {
    const route = await prisma.route.create({
      data: {
        origin: input.origin,
        destination: input.destination,
        fare: input.fare,
      },
      select: { id: true },
    });

    return serviceSuccess(route);
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return serviceFailure('Rute dengan asal dan tujuan tersebut sudah ada.', 'destination');
    }

    throw error;
  }
}

export async function updateRoute(input: UpdateRouteInput): Promise<ServiceResult<SavedRecord>> {
  try {
    const route = await prisma.route.update({
      where: { id: input.id },
      data: {
        origin: input.origin,
        destination: input.destination,
        fare: input.fare,
      },
      select: { id: true },
    });

    return serviceSuccess(route);
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return serviceFailure('Rute dengan asal dan tujuan tersebut sudah ada.', 'destination');
    }

    if (isRecordNotFoundError(error)) {
      return serviceFailure('Rute tidak ditemukan.');
    }

    throw error;
  }
}

async function routeExists(routeId: string): Promise<boolean> {
  const route = await prisma.route.findUnique({
    where: { id: routeId },
    select: { id: true },
  });

  return Boolean(route);
}

export async function createSchedule(
  input: CreateScheduleInput,
): Promise<ServiceResult<SavedRecord>> {
  if (!(await routeExists(input.routeId))) {
    return serviceFailure('Rute tidak ditemukan.', 'routeId');
  }

  try {
    const schedule = await prisma.schedule.create({
      data: {
        routeId: input.routeId,
        departureTime: input.departureTime,
        voyageNumber: input.voyageNumber,
        direction: input.direction,
      },
      select: { id: true },
    });

    return serviceSuccess(schedule);
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return serviceFailure('Jadwal dengan rute, nomor voyage, dan arah tersebut sudah ada.');
    }

    throw error;
  }
}

export async function updateSchedule(
  input: UpdateScheduleInput,
): Promise<ServiceResult<SavedRecord>> {
  if (!(await routeExists(input.routeId))) {
    return serviceFailure('Rute tidak ditemukan.', 'routeId');
  }

  try {
    const schedule = await prisma.schedule.update({
      where: { id: input.id },
      data: {
        routeId: input.routeId,
        departureTime: input.departureTime,
        voyageNumber: input.voyageNumber,
        direction: input.direction,
      },
      select: { id: true },
    });

    return serviceSuccess(schedule);
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return serviceFailure('Jadwal dengan rute, nomor voyage, dan arah tersebut sudah ada.');
    }

    if (isRecordNotFoundError(error)) {
      return serviceFailure('Jadwal tidak ditemukan.');
    }

    throw error;
  }
}
