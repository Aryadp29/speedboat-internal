import type { VerificationStatus } from '@prisma/client';

export interface VerificationReviewState {
  verificationStatus: VerificationStatus;
  driverFilledAt: Date | null;
  crewFilledAt: Date | null;
}

/**
 * A report is ready for review only after both the driver and the recorder
 * have saved their sections. The completeness field is derived from these
 * timestamps, but checking the timestamps directly keeps the rule safe even
 * if older data has a stale completeness value.
 */
export function hasCompleteTripReport(state: VerificationReviewState): boolean {
  return state.driverFilledAt !== null && state.crewFilledAt !== null;
}

export function canVerifyTrip(state: VerificationReviewState): boolean {
  return state.verificationStatus === 'menunggu' && hasCompleteTripReport(state);
}

/**
 * Returning a verified trip is the deliberate way to unlock it for correction.
 * A returned trip stays with the crew until they save a correction, which puts
 * it back into the waiting queue.
 */
export function canReturnTrip(state: VerificationReviewState): boolean {
  return (
    (state.verificationStatus === 'menunggu' || state.verificationStatus === 'terverifikasi') &&
    hasCompleteTripReport(state)
  );
}

/**
 * Pembatalan menutup trip yang tidak jadi beroperasi. Trip yang sudah
 * terverifikasi harus dibuka kembali lebih dulu agar keputusan Owner tetap
 * melewati satu jalur koreksi yang tercatat.
 */
export function canCancelTrip(state: Pick<VerificationReviewState, 'verificationStatus'>): boolean {
  return state.verificationStatus === 'menunggu' || state.verificationStatus === 'dikembalikan';
}
