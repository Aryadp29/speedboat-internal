/**
 * Maintenance is a historical cost record. A future date would make the cost
 * look like it has already been incurred, so the service only accepts today
 * or an earlier WIB calendar date.
 */
export function isMaintenanceDateInFuture(date: Date, today: Date): boolean {
  return date.getTime() > today.getTime();
}

export function sumMaintenanceCosts(records: Array<{ cost: number }>): number {
  return records.reduce((total, record) => total + record.cost, 0);
}
