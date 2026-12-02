import { CleanedUsageData, ConflictingRecordGroup, UsageRecord, UsageSummary } from "../types/usage";

const metricFields = ["requests", "errors", "p95_ms", "cost_usd"] as const;

function exactRecordKey(record: UsageRecord): string {
  // Include every field so records differing in any value are preserved.
  return JSON.stringify([
    record.date,
    record.service,
    record.region,
    record.requests,
    record.errors,
    record.p95_ms,
    record.cost_usd,
  ]);
}

function groupKey(record: UsageRecord): string {
  return `${record.date}|${record.service}|${record.region}`;
}

function sameMetrics(left: UsageRecord, right: UsageRecord): boolean {
  return metricFields.every((field) => left[field] === right[field]);
}

export function cleanUsageData(input: UsageRecord[]): CleanedUsageData {
  const seen = new Set<string>();
  const records: UsageRecord[] = [];
  let exactDuplicatesRemoved = 0;

  for (const sourceRecord of input) {
    const key = exactRecordKey(sourceRecord);
    if (seen.has(key)) {
      exactDuplicatesRemoved += 1;
      continue;
    }
    seen.add(key);

    const record: UsageRecord = {
      ...sourceRecord,
      service: sourceRecord.service.trim().toLowerCase(),
      region: sourceRecord.region.trim(),
    };
    records.push(record);
  }

  const byIdentity = new Map<string, UsageRecord[]>();
  for (const record of records) {
    const key = groupKey(record);
    const group = byIdentity.get(key) ?? [];
    group.push(record);
    byIdentity.set(key, group);
  }

  const conflictingRecords: ConflictingRecordGroup[] = [];
  for (const [key, group] of byIdentity) {
    if (group.length > 1 && group.some((record) => !sameMetrics(group[0], record))) {
      conflictingRecords.push({ key, records: group });
    }
  }

  return {
    records,
    exactDuplicatesRemoved,
    conflictingRecords,
    excludedNegativeCostRecords: records.filter((record) => record.cost_usd < 0),
  };
}

export function buildSummary(
  records: UsageRecord[],
  cleanedData: Pick<CleanedUsageData, "exactDuplicatesRemoved" | "conflictingRecords">,
): UsageSummary {
  const costRecords = records.filter((record) => record.cost_usd >= 0);
  const p95Values = records.flatMap((record) => record.p95_ms === null ? [] : [record.p95_ms]);

  return {
    recordCount: records.length,
    serviceCount: new Set(records.map((record) => record.service)).size,
    totalRequests: records.reduce((sum, record) => sum + record.requests, 0),
    totalErrors: records.reduce((sum, record) => sum + record.errors, 0),
    averageP95Ms: p95Values.length === 0
      ? null
      : p95Values.reduce((sum, value) => sum + value, 0) / p95Values.length,
    validCostTotalUsd: costRecords.reduce((sum, record) => sum + record.cost_usd, 0),
    excludedNegativeCostRecords: records.filter((record) => record.cost_usd < 0),
    conflictingRecords: cleanedData.conflictingRecords,
    exactDuplicatesRemoved: cleanedData.exactDuplicatesRemoved,
    missingP95Count: records.filter((record) => record.p95_ms === null).length,
  };
}
