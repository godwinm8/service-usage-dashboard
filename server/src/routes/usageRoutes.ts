import { Router } from "express";
import { buildSummary } from "../cleaning/usageData";
import { CleanedUsageData } from "../types/usage";
import { ApiError } from "../utils/errors";

export function createUsageRouter(data: CleanedUsageData): Router {
  const router = Router();

  function getFilteredRecords(serviceValue: unknown) {
    if (serviceValue === undefined) return data.records;
    if (typeof serviceValue !== "string" || serviceValue.trim() === "") {
      throw new ApiError(400, "The service query parameter must be a non-empty service name.");
    }
    const service = serviceValue.trim().toLowerCase();
    const exists = data.records.some((record) => record.service === service);
    if (!exists) throw new ApiError(400, `Unknown service '${serviceValue.trim()}'.`);
    return data.records.filter((record) => record.service === service);
  }

  function qualityFor(records: typeof data.records) {
    const keys = new Set(records.map((record) => `${record.date}|${record.service}|${record.region}`));
    return {
      exactDuplicatesRemoved: data.exactDuplicatesRemoved,
      conflictingRecords: data.conflictingRecords.filter((group) => keys.has(group.key)),
      excludedNegativeCostRecords: records.filter((record) => record.cost_usd < 0),
    };
  }

  router.get("/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  router.get("/usage", (request, response) => {
    const records = getFilteredRecords(request.query.service);
    response.json({ count: records.length, records, dataQuality: qualityFor(records) });
  });

  router.get("/services", (request, response) => {
    const records = getFilteredRecords(request.query.service);
    response.json({ services: [...new Set(records.map((record) => record.service))].sort() });
  });

  router.get("/summary", (request, response) => {
    const records = getFilteredRecords(request.query.service);
    const conflicts = data.conflictingRecords.filter((group) =>
      group.records.some((record) => records.includes(record)),
    );
    response.json(buildSummary(records, {
      exactDuplicatesRemoved: data.exactDuplicatesRemoved,
      conflictingRecords: conflicts,
    }));
  });

  return router;
}
