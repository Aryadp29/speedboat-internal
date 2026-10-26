import type { Direction, VesselStatus } from '@prisma/client';

export const VESSEL_STATUS_LABELS: Record<VesselStatus, string> = {
  aktif: 'Aktif',
  perawatan: 'Perawatan',
};

export const DIRECTION_LABELS: Record<Direction, string> = {
  berangkat: 'Berangkat',
  pulang: 'Pulang',
};

export function formatRouteLabel(route: { origin: string; destination: string }): string {
  return `${route.origin} → ${route.destination}`;
}
