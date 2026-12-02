import assert from "node:assert/strict";
import test from "node:test";
import { buildSummary, cleanUsageData } from "../src/cleaning/usageData";
import { UsageRecord } from "../src/types/usage";

function record(overrides: Partial<UsageRecord> = {}): UsageRecord {
  return {
    date: "2026-10-01",
    service: " demo-api ",
    region: "us-east-1",
    requests: 10,
    errors: 1,
    p95_ms: 50,
    cost_usd: 2.5,
    ...overrides,
  };
}

test("normalizes service names and removes only exact records across every field", () => {
  const result = cleanUsageData([
    record(),
    record(),
    record({ requests: 11 }),
    record({ date: "2026-10-02" }),
  ]);

  assert.equal(result.records.length, 3);
  assert.equal(result.exactDuplicatesRemoved, 1);
  assert.ok(result.records.every((item) => item.service === "demo-api"));
  assert.equal(result.conflictingRecords.length, 1);
  assert.equal(result.conflictingRecords[0].records.length, 2);
});

test("preserves normalized-name conflicts, null p95, and flags negative cost", () => {
  const result = cleanUsageData([
    record({ service: "Payments-API", requests: 20, p95_ms: null, cost_usd: -4 }),
    record({ service: " payments-api ", requests: 21, p95_ms: 80, cost_usd: 5 }),
  ]);

  assert.equal(result.records.length, 2);
  assert.equal(result.conflictingRecords.length, 1);
  assert.equal(result.excludedNegativeCostRecords.length, 1);
  assert.equal(result.records[0].p95_ms, null);
});

test("does not call records exact duplicates when a source field differs", () => {
  const result = cleanUsageData([
    record({ service: "Payments-API" }),
    record({ service: "payments-api" }),
  ]);

  assert.equal(result.exactDuplicatesRemoved, 0);
  assert.equal(result.records.length, 2);
});

test("summary excludes negative cost and applies calculations only to supplied filtered records", () => {
  const cleaned = cleanUsageData([
    record({ service: "alpha", requests: 10, errors: 2, p95_ms: 20, cost_usd: 3 }),
    record({ service: "alpha", date: "2026-10-02", requests: 4, errors: 1, p95_ms: null, cost_usd: -2 }),
    record({ service: "beta", date: "2026-10-03", requests: 100, errors: 8, p95_ms: 100, cost_usd: 50 }),
  ]);
  const alpha = cleaned.records.filter((item) => item.service === "alpha");
  const summary = buildSummary(alpha, cleaned);

  assert.equal(summary.recordCount, 2);
  assert.equal(summary.serviceCount, 1);
  assert.equal(summary.totalRequests, 14);
  assert.equal(summary.totalErrors, 3);
  assert.equal(summary.averageP95Ms, 20);
  assert.equal(summary.validCostTotalUsd, 3);
  assert.equal(summary.excludedNegativeCostRecords.length, 1);
  assert.equal(summary.missingP95Count, 1);
});
