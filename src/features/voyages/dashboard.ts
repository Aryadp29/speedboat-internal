import type { ExpenseType, VerificationStatus } from '@prisma/client';

export type WorkerRole = 'sopir' | 'abk';

export type WorkerTripState =
  'needs-input' | 'waiting-partner' | 'ready' | 'verified' | 'returned' | 'cancelled';

export interface WorkerTripRecord {
  driverFilledAt: Date | null;
  crewFilledAt: Date | null;
  verificationStatus: VerificationStatus;
}

export interface WorkerDaySummary {
  tripCount: number;
  needsInput: number;
  waitingPartner: number;
  readyForReview: number;
  returned: number;
  verified: number;
  cancelled: number;
}

export interface WorkerExpenseRecord {
  type: ExpenseType;
  amount: number;
  liters: unknown;
}

export interface WorkerExpenseSummary {
  fuelCost: number;
  otherCost: number;
  totalCost: number;
  fuelLiters: number;
}

export function workerPartnerLabel(role: WorkerRole): string {
  return role === 'sopir' ? 'ABK' : 'Sopir';
}

function ownReportFilled(trip: WorkerTripRecord, role: WorkerRole): boolean {
  return role === 'sopir' ? trip.driverFilledAt !== null : trip.crewFilledAt !== null;
}

function partnerReportFilled(trip: WorkerTripRecord, role: WorkerRole): boolean {
  return role === 'sopir' ? trip.crewFilledAt !== null : trip.driverFilledAt !== null;
}

/**
 * Status yang terlihat oleh pekerja untuk satu leg. Trip yang dikembalikan
 * selalu dianggap perlu diperbaiki, karena Owner dapat meminta koreksi dari
 * Sopir maupun ABK.
 */
export function getWorkerTripState(trip: WorkerTripRecord, role: WorkerRole): WorkerTripState {
  if (trip.verificationStatus === 'dibatalkan') {
    return 'cancelled';
  }

  if (trip.verificationStatus === 'terverifikasi') {
    return 'verified';
  }

  if (trip.verificationStatus === 'dikembalikan') {
    return 'returned';
  }

  if (!ownReportFilled(trip, role)) {
    return 'needs-input';
  }

  if (!partnerReportFilled(trip, role)) {
    return 'waiting-partner';
  }

  return 'ready';
}

export function summarizeWorkerDay(trips: WorkerTripRecord[], role: WorkerRole): WorkerDaySummary {
  const summary: WorkerDaySummary = {
    tripCount: trips.length,
    needsInput: 0,
    waitingPartner: 0,
    readyForReview: 0,
    returned: 0,
    verified: 0,
    cancelled: 0,
  };

  for (const trip of trips) {
    switch (getWorkerTripState(trip, role)) {
      case 'needs-input':
        summary.needsInput += 1;
        break;
      case 'waiting-partner':
        summary.waitingPartner += 1;
        break;
      case 'ready':
        summary.readyForReview += 1;
        break;
      case 'returned':
        summary.returned += 1;
        break;
      case 'verified':
        summary.verified += 1;
        break;
      case 'cancelled':
        summary.cancelled += 1;
        break;
    }
  }

  return summary;
}

export function summarizeWorkerExpenses(expenses: WorkerExpenseRecord[]): WorkerExpenseSummary {
  const summary: WorkerExpenseSummary = {
    fuelCost: 0,
    otherCost: 0,
    totalCost: 0,
    fuelLiters: 0,
  };

  for (const expense of expenses) {
    summary.totalCost += expense.amount;

    if (expense.type === 'bbm') {
      summary.fuelCost += expense.amount;
      summary.fuelLiters += Number(expense.liters ?? 0);
    } else {
      summary.otherCost += expense.amount;
    }
  }

  return summary;
}
