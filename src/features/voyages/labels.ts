import type { CompletenessStatus, Direction, VerificationStatus } from '@prisma/client';

export const TRIP_DIRECTION_LABELS: Record<Direction, string> = {
  berangkat: 'Pergi',
  pulang: 'Pulang',
};

export const COMPLETENESS_LABELS: Record<CompletenessStatus, string> = {
  belum: 'Belum diisi',
  sebagian: 'Sebagian',
  lengkap: 'Lengkap',
};

export const VERIFICATION_LABELS: Record<VerificationStatus, string> = {
  menunggu: 'Menunggu verifikasi',
  terverifikasi: 'Terverifikasi',
  dikembalikan: 'Dikembalikan',
  dibatalkan: 'Dibatalkan',
};

export type StatusBadgeVariant = 'success' | 'warning' | 'destructive' | 'outline';

export function getCompletenessBadgeVariant(status: CompletenessStatus): StatusBadgeVariant {
  if (status === 'lengkap') {
    return 'success';
  }

  if (status === 'sebagian') {
    return 'warning';
  }

  return 'outline';
}

export function getVerificationBadgeVariant(status: VerificationStatus): StatusBadgeVariant {
  if (status === 'terverifikasi') {
    return 'success';
  }

  if (status === 'dikembalikan' || status === 'dibatalkan') {
    return 'destructive';
  }

  return 'warning';
}

export function formatVoyageLabel(voyageNumber: number): string {
  return `Voyage ${voyageNumber}`;
}
