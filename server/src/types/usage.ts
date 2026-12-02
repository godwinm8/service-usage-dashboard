export interface UsageRecord {
  date: string;
  service: string;
  region: string;
  requests: number;
  errors: number;
  p95_ms: number | null;
  cost_usd: number;
}

export interface ConflictingRecordGroup {
  key: string;
  records: UsageRecord[];
}

export interface CleanedUsageData {
  records: UsageRecord[];
  exactDuplicatesRemoved: number;
  conflictingRecords: ConflictingRecordGroup[];
  excludedNegativeCostRecords: UsageRecord[];
}

export interface UsageSummary {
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
