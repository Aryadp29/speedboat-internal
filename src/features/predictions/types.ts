import type { Direction } from '@prisma/client';

export type ForecastBasis = 'schedule-weekday' | 'schedule' | 'weekday' | 'overall' | 'none';

export interface PredictionObservation {
  date: Date;
  scheduleId: string;
  passengerCount: number;
  fuelLiters: number | null;
  isDummy: boolean;
}

export interface PredictionTarget {
  date: Date;
  scheduleId: string;
}

export interface ForecastValue {
  passengerCount: number;
  fuelLiters: number | null;
  passengerBasis: ForecastBasis;
  fuelBasis: ForecastBasis;
  passengerSampleCount: number;
  fuelSampleCount: number;
}

export interface ForecastModel {
  readonly method: string;
  predict(target: PredictionTarget): ForecastValue;
}

export interface PredictionSchedule {
  id: string;
  departureTime: string;
  voyageNumber: number;
  direction: Direction;
  route: {
    origin: string;
    destination: string;
    fare: number | null;
  };
}

export interface PredictionHorizon {
  from: Date;
  to: Date;
}

export interface PredictionForecastRow {
  date: Date;
  schedule: PredictionSchedule;
  value: ForecastValue;
  estimatedRevenue: number | null;
  vesselName: string | null;
  capacity: number | null;
}

export interface PredictionSummary {
  dayCount: number;
  tripCount: number;
  predictedPassengers: number;
  predictedFuelLiters: number;
  estimatedRevenue: number;
  tripsWithoutFare: number;
  tripsWithoutFuel: number;
  knownCapacityCount: number;
  overCapacityCount: number;
  averagePassengersPerTrip: number;
  occupancyPercent: number | null;
}

export interface PredictionAccuracyPrediction {
  targetDate: Date;
  scheduleId: string;
  predictedPassengers: number;
}

export interface PredictionAccuracyActual {
  date: Date;
  scheduleId: string;
  passengerCount: number;
}

export interface PredictionAccuracyComparison {
  targetDate: Date;
  scheduleId: string;
  predictedPassengers: number;
  actualPassengers: number;
  absoluteError: number;
  percentageError: number | null;
}

export interface PredictionAccuracyMetrics {
  comparedCount: number;
  mae: number | null;
  mape: number | null;
}

export interface PredictionAccuracyResult extends PredictionAccuracyMetrics {
  comparisons: PredictionAccuracyComparison[];
}

export interface PredictionAccuracyRow extends PredictionAccuracyComparison {
  schedule: PredictionSchedule;
}

export interface PredictionAccuracyView extends PredictionAccuracyMetrics {
  rows: PredictionAccuracyRow[];
}

export interface OwnerPredictionView {
  today: Date;
  horizon: PredictionHorizon;
  accuracyWindow: PredictionHorizon;
  method: string;
  methodLabel: string;
  historyObservationCount: number;
  hasHistory: boolean;
  schedules: PredictionSchedule[];
  rows: PredictionForecastRow[];
  summary: PredictionSummary;
  accuracy: PredictionAccuracyView;
}
