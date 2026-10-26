export type ReportExpenseType = 'bbm' | 'lainnya';

export interface ReportTripExpense {
  type: ReportExpenseType;
  amount: number;
}

export interface ReportTripRevenue {
  amount: number;
  source: string;
}

export interface ReportVesselRelation {
  id: string;
  name: string;
  capacity: number;
}

export interface ReportVoyageRelation {
  id: string;
  voyageNumber: number;
  vessel: ReportVesselRelation | null;
  driver: { name: string } | null;
  _count: {
    trips: number;
  };
}

export interface ReportTrip {
  id: string;
  date: Date;
  passengerCount: number | null;
  voyage: ReportVoyageRelation;
  expenses: ReportTripExpense[];
  revenues: ReportTripRevenue[];
}

export interface ReportMaintenanceRecord {
  id: string;
  date: Date;
  serviceType: string;
  cost: number;
  vessel: {
    id: string;
    name: string;
  };
}

export interface ReportSummary {
  passengerCount: number;
  revenue: number;
  verifiedTripCount: number;
  verifiedVoyageCount: number;
  operatingDayCount: number;
  fuelCost: number;
  otherExpenseCost: number;
  maintenanceCost: number;
  operatingExpense: number;
  totalExpense: number;
  netEstimate: number;
  averagePassengersPerTrip: number;
  occupancyPercent: number | null;
  tripsWithoutRevenue: number;
}

export interface ReportCostBreakdown {
  fuel: number;
  other: number;
  maintenance: number;
  total: number;
}

export interface DailyReportPoint {
  date: string;
  passengers: number;
  revenue: number;
  operatingExpense: number;
  maintenanceCost: number;
  totalExpense: number;
}

export interface VesselReportSummary {
  vesselId: string;
  vesselName: string;
  tripCount: number;
  passengerCount: number;
  revenue: number;
  fuelCost: number;
  otherExpenseCost: number;
  maintenanceCost: number;
  totalExpense: number;
  netEstimate: number;
  occupancyPercent: number | null;
}

export interface VoyageReportSummary {
  voyageId: string;
  date: Date;
  voyageNumber: number;
  vesselName: string | null;
  driverName: string | null;
  verifiedTripCount: number;
  totalTripCount: number;
  passengerCount: number;
  revenue: number;
  operatingExpense: number;
  netEstimate: number;
}

export interface ReportMaintenanceItem {
  id: string;
  date: Date;
  serviceType: string;
  cost: number;
  vesselId: string;
  vesselName: string;
}

export interface ReportResult {
  summary: ReportSummary;
  costBreakdown: ReportCostBreakdown;
  daily: DailyReportPoint[];
  vessels: VesselReportSummary[];
  voyages: VoyageReportSummary[];
  maintenance: ReportMaintenanceItem[];
}

export interface ReportAttention {
  verified: number;
  waitingReview: number;
  returned: number;
  incomplete: number;
}

export interface ReportRange {
  from: Date;
  to: Date;
}
