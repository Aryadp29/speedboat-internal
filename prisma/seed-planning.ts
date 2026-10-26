export type SeedDirection = 'berangkat' | 'pulang';

export interface PassengerPlanInput {
  weekday: number;
  voyageNumber: number;
  direction: SeedDirection;
  capacity: number;
  variation: number;
}

export function getPassengerBaseline(
  weekday: number,
  voyageNumber: number,
  direction: SeedDirection,
): number {
  const isWeekend = weekday === 0 || weekday === 6;
  const isMorningVoyage = voyageNumber === 1;

  let baseline = isWeekend ? (isMorningVoyage ? 25 : 29) : isMorningVoyage ? 18 : 14;

  if (direction === 'pulang') {
    baseline += 1;
  }

  if (weekday === 5 && direction === 'berangkat') {
    baseline += 2;
  }

  return baseline;
}

export function getPassengerCount({
  weekday,
  voyageNumber,
  direction,
  capacity,
  variation,
}: PassengerPlanInput): number {
  const baseline = getPassengerBaseline(weekday, voyageNumber, direction);

  return Math.max(4, Math.min(capacity, baseline + variation));
}

export function getFuelLiters(passengerCount: number, variation: number): number {
  return Math.max(1, roundTo(22 + passengerCount * 0.35 + variation, 2));
}

export function getFuelAmount(liters: number, pricePerLiter = 12_000): number {
  return Math.round((liters * pricePerLiter) / 100) * 100;
}

export function createRandom(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);

    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}

export function randomInt(random: () => number, min: number, max: number): number {
  return Math.floor(random() * (max - min + 1)) + min;
}

export function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;

  return Math.round(value * factor) / factor;
}
