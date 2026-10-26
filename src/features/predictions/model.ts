import type {
  ForecastBasis,
  ForecastModel,
  ForecastValue,
  PredictionObservation,
  PredictionTarget,
} from './types';

export const PREDICTION_METHOD = 'weighted-dow-schedule-v1';
export const PREDICTION_METHOD_LABEL = 'Rata-rata tertimbang per jadwal dan hari dalam minggu';
export const PREDICTION_RECENCY_HALF_LIFE_DAYS = 14;

const DAY_MS = 24 * 60 * 60 * 1000;

interface Aggregate {
  passengerWeight: number;
  passengerTotal: number;
  passengerSamples: number;
  fuelWeight: number;
  fuelTotal: number;
  fuelSamples: number;
}

function createAggregate(): Aggregate {
  return {
    passengerWeight: 0,
    passengerTotal: 0,
    passengerSamples: 0,
    fuelWeight: 0,
    fuelTotal: 0,
    fuelSamples: 0,
  };
}

function addObservation(
  aggregate: Aggregate,
  observation: PredictionObservation,
  weight: number,
): void {
  aggregate.passengerWeight += weight;
  aggregate.passengerTotal += observation.passengerCount * weight;
  aggregate.passengerSamples += 1;

  if (observation.fuelLiters !== null) {
    aggregate.fuelWeight += weight;
    aggregate.fuelTotal += observation.fuelLiters * weight;
    aggregate.fuelSamples += 1;
  }
}

function getOrCreate<TKey>(map: Map<TKey, Aggregate>, key: TKey): Aggregate {
  const existing = map.get(key);

  if (existing) {
    return existing;
  }

  const aggregate = createAggregate();
  map.set(key, aggregate);

  return aggregate;
}

function round(value: number, fractionDigits: number): number {
  const factor = 10 ** fractionDigits;

  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function getAgeInDays(referenceDate: Date, date: Date): number {
  return Math.max(0, Math.round((referenceDate.getTime() - date.getTime()) / DAY_MS));
}

function getWeight(referenceDate: Date, date: Date): number {
  return 0.5 ** (getAgeInDays(referenceDate, date) / PREDICTION_RECENCY_HALF_LIFE_DAYS);
}

interface BasisCandidate {
  aggregate: Aggregate | undefined;
  basis: ForecastBasis;
}

interface ResolvedForecast {
  value: number | null;
  basis: ForecastBasis;
  sampleCount: number;
}

function resolvePassenger(candidates: BasisCandidate[]): ResolvedForecast {
  for (const candidate of candidates) {
    if (
      candidate.aggregate &&
      candidate.aggregate.passengerSamples > 0 &&
      candidate.aggregate.passengerWeight > 0
    ) {
      return {
        value: round(candidate.aggregate.passengerTotal / candidate.aggregate.passengerWeight, 0),
        basis: candidate.basis,
        sampleCount: candidate.aggregate.passengerSamples,
      };
    }
  }

  return { value: null, basis: 'none', sampleCount: 0 };
}

function resolveFuel(candidates: BasisCandidate[]): ResolvedForecast {
  for (const candidate of candidates) {
    if (
      candidate.aggregate &&
      candidate.aggregate.fuelSamples > 0 &&
      candidate.aggregate.fuelWeight > 0
    ) {
      return {
        value: round(candidate.aggregate.fuelTotal / candidate.aggregate.fuelWeight, 2),
        basis: candidate.basis,
        sampleCount: candidate.aggregate.fuelSamples,
      };
    }
  }

  return { value: null, basis: 'none', sampleCount: 0 };
}

/**
 * The model deliberately stays simple and explainable: a recency-weighted
 * average for the same schedule and weekday, with progressively broader
 * fallbacks when history is thin. It is kept behind ForecastModel so the
 * method can be replaced without changing the prediction page or queries.
 */
export function createWeightedAverageForecastModel(
  observations: PredictionObservation[],
  referenceDate: Date,
): ForecastModel {
  const byScheduleWeekday = new Map<string, Aggregate>();
  const bySchedule = new Map<string, Aggregate>();
  const byWeekday = new Map<number, Aggregate>();
  const overall = createAggregate();

  for (const observation of observations) {
    if (observation.date.getTime() > referenceDate.getTime()) {
      continue;
    }

    const weight = getWeight(referenceDate, observation.date);
    const weekday = observation.date.getUTCDay();
    const scheduleWeekdayKey = `${observation.scheduleId}:${weekday}`;

    addObservation(getOrCreate(byScheduleWeekday, scheduleWeekdayKey), observation, weight);
    addObservation(getOrCreate(bySchedule, observation.scheduleId), observation, weight);
    addObservation(getOrCreate(byWeekday, weekday), observation, weight);
    addObservation(overall, observation, weight);
  }

  return {
    method: PREDICTION_METHOD,
    predict(target: PredictionTarget): ForecastValue {
      const weekday = target.date.getUTCDay();
      const candidates: BasisCandidate[] = [
        {
          aggregate: byScheduleWeekday.get(`${target.scheduleId}:${weekday}`),
          basis: 'schedule-weekday',
        },
        { aggregate: bySchedule.get(target.scheduleId), basis: 'schedule' },
        { aggregate: byWeekday.get(weekday), basis: 'weekday' },
        { aggregate: overall, basis: 'overall' },
      ];

      const passenger = resolvePassenger(candidates);
      const fuel = resolveFuel(candidates);

      return {
        passengerCount: Math.max(0, passenger.value ?? 0),
        fuelLiters: fuel.value === null ? null : Math.max(0, fuel.value),
        passengerBasis: passenger.basis,
        fuelBasis: fuel.basis,
        passengerSampleCount: passenger.sampleCount,
        fuelSampleCount: fuel.sampleCount,
      };
    },
  };
}
