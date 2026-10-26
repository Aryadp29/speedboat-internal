import 'server-only';

import { getReportSourceData, type ReportFilters } from './queries';
import { buildReportResult } from './rules';
import type { ReportAttention, ReportResult } from './types';

export interface OwnerReport {
  report: ReportResult;
  attention: ReportAttention;
}

/**
 * Loads the verified rows once and returns the report plus the operational
 * counts that are intentionally excluded from the report totals.
 */
export async function getOwnerReport(filters: ReportFilters): Promise<OwnerReport> {
  const source = await getReportSourceData(filters);

  return {
    report: buildReportResult(filters, source.trips, source.maintenance),
    attention: source.attention,
  };
}
