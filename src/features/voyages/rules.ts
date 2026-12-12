import type { CompletenessStatus, VerificationStatus } from '@prisma/client';

import { parseDateOnly } from '@/lib/date';

export interface OperationalTripRecord {
  actualDeparture: Date | null;
  actualArrival: Date | null;
  issueNotes: string | null;
  driverFilledAt: Date | null;
  passengerCount: number | null;
  crewFilledAt: Date | null;
  verifiedAt: Date | null;
  verificationStatus: VerificationStatus;
  _count?: {
    expenses: number;
    revenues: number;
  };
}

export interface TripCompletenessRecord {
  completenessStatus: CompletenessStatus;
}

/**
 * Assignment describes who is responsible for a voyage. Once any operational
 * data or verification exists, changing it would break the historical record.
 */
export function hasVoyageOperationalData(trips: OperationalTripRecord[]): boolean {
  return trips.some(
    (trip) =>
      trip.actualDeparture !== null ||
      trip.actualArrival !== null ||
      trip.issueNotes !== null ||
      trip.driverFilledAt !== null ||
      trip.passengerCount !== null ||
      trip.crewFilledAt !== null ||
      trip.verifiedAt !== null ||
      trip.verificationStatus !== 'menunggu' ||
      (trip._count?.expenses ?? 0) > 0 ||
      (trip._count?.revenues ?? 0) > 0,
  );
}

export function deriveCompleteness(input: {
  driverFilled: boolean;
  crewFilled: boolean;
}): CompletenessStatus {
  if (input.driverFilled && input.crewFilled) {
    return 'lengkap';
  }

  if (input.driverFilled || input.crewFilled) {
    return 'sebagian';
  }

  return 'belum';
}

export function summarizeVoyageCompleteness(trips: TripCompletenessRecord[]): CompletenessStatus {
  if (trips.length === 0 || trips.every((trip) => trip.completenessStatus === 'belum')) {
    return 'belum';
  }

  if (trips.every((trip) => trip.completenessStatus === 'lengkap')) {
    return 'lengkap';
  }

  return 'sebagian';
}

export function canEditDriverReport(status: VerificationStatus): boolean {
  return status === 'menunggu' || status === 'dikembalikan';
}

/** Reads a `YYYY-MM-DD` query value, falling back when it is missing or invalid. */
export function parseVoyageDateParam(value: string | undefined, fallback: Date): Date {
  if (!value) {
    return fallback;
  }

  try {
    return parseDateOnly(value);
  } catch {
    return fallback;
  }
}
