import type { Direction } from '@prisma/client';

import { DIRECTION_LABELS, formatRouteLabel } from '@/features/master-data/labels';
import { formatDateOnlyLong } from '@/lib/date';

import type { MaintenanceSourceTripInfo } from './types';

interface SourceTripLike {
  id: string;
  date: Date;
  issueNotes: string | null;
  voyage: {
    id: string;
    voyageNumber: number;
    vessel: {
      name: string;
    } | null;
  };
  schedule: {
    direction: Direction;
    route: {
      origin: string;
      destination: string;
    };
  };
}

export function toMaintenanceSourceTripInfo(
  trip: SourceTripLike | null,
): MaintenanceSourceTripInfo | null {
  if (!trip) {
    return null;
  }

  return {
    id: trip.id,
    href: `/owner/voyages/${trip.voyage.id}#trip-${trip.id}`,
    label: `Voyage ${trip.voyage.voyageNumber} • ${
      DIRECTION_LABELS[trip.schedule.direction]
    } • ${formatRouteLabel(trip.schedule.route)} • ${formatDateOnlyLong(trip.date)}`,
    issueNotes: trip.issueNotes,
    vesselName: trip.voyage.vessel?.name ?? null,
  };
}
