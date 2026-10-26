import type { CompletenessStatus, VerificationStatus } from '@prisma/client';

import { Badge } from '@/components/ui/badge';
import {
  COMPLETENESS_LABELS,
  getCompletenessBadgeVariant,
  getVerificationBadgeVariant,
  VERIFICATION_LABELS,
} from '@/features/voyages/labels';

export function CompletenessBadge({ status }: { status: CompletenessStatus }) {
  return <Badge variant={getCompletenessBadgeVariant(status)}>{COMPLETENESS_LABELS[status]}</Badge>;
}

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  return <Badge variant={getVerificationBadgeVariant(status)}>{VERIFICATION_LABELS[status]}</Badge>;
}

export function AssignmentBadge({ assigned }: { assigned: boolean }) {
  return (
    <Badge variant={assigned ? 'success' : 'warning'}>
      {assigned ? 'Sudah ditugaskan' : 'Belum ditugaskan'}
    </Badge>
  );
}
