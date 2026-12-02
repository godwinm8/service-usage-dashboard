export interface UsageRecord {
  date: string;
  service: string;
  region: string;
  requests: number;
  errors: number;
  p95_ms: number | null;
  cost_usd: number;
}

export interface ConflictingRecordGroup { key: string; records: UsageRecord[] }
export interface UsageDataQuality {
  exactDuplicatesRemoved: number;
  conflictingRecords: ConflictingRecordGroup[];
  excludedNegativeCostRecords: UsageRecord[];
}
export interface UsageResponse { count: number; records: UsageRecord[]; dataQuality: UsageDataQuality }
export interface ServicesResponse { services: string[] }
export interface SummaryResponse {
  recordCount: number;
  serviceCount: number;
  totalRequests: number;
  totalErrors: number;
  averageP95Ms: number | null;
  validCostTotalUsd: number;
  excludedNegativeCostRecords: UsageRecord[];
  conflictingRecords: ConflictingRecordGroup[];
  exactDuplicatesRemoved: number;
  missingP95Count: number;
}
export interface HealthResponse { status: string }
export interface DashboardData {
  health: HealthResponse;
  usage: UsageResponse;
  services: ServicesResponse;
  summary: SummaryResponse;
}
