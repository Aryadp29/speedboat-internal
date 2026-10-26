/**
 * Revenue rules are isolated so the temporary passenger × fare assumption can
 * be replaced without touching trip recording or report screens.
 */
export function calculatePassengerRevenue(
  passengerCount: number,
  farePerPassenger: number | null,
): number | null {
  if (!Number.isInteger(passengerCount) || passengerCount < 0) {
    throw new RangeError('Passenger count must be a non-negative integer');
  }

  if (farePerPassenger === null) {
    return null;
  }

  if (!Number.isInteger(farePerPassenger) || farePerPassenger < 0) {
    throw new RangeError('Fare must be a non-negative integer');
  }

  return passengerCount * farePerPassenger;
}
