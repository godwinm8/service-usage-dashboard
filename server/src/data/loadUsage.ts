import { readFile } from "node:fs/promises";
import { datasetPath } from "../config/paths";
import { UsageRecord } from "../types/usage";

const EXPECTED_FIELDS = [
  "cost_usd",
  "date",
  "errors",
  "p95_ms",
  "region",
  "requests",
  "service",
].sort();

export class DatasetError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DatasetError";
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

export function validateUsageData(value: unknown): UsageRecord[] {
  if (!Array.isArray(value)) {
    throw new DatasetError("Dataset must be a JSON array of usage records.");
  }

  return value.map((item: unknown, index: number): UsageRecord => {
    const prefix = `Record at index ${index}`;
    if (!isObject(item)) throw new DatasetError(`${prefix} must be an object.`);

    const actualFields = Object.keys(item).sort();
    if (actualFields.join(",") !== EXPECTED_FIELDS.join(",")) {
      throw new DatasetError(
        `${prefix} must contain exactly these fields: ${EXPECTED_FIELDS.join(", ")}.`,
      );
    }

    if (typeof item.date !== "string" || !isValidDate(item.date)) {
      throw new DatasetError(`${prefix} has an invalid date; expected a real YYYY-MM-DD date.`);
    }
    for (const field of ["service", "region"] as const) {
      if (typeof item[field] !== "string" || item[field].trim().length === 0) {
        throw new DatasetError(`${prefix} has an empty or invalid ${field}.`);
      }
    }
    for (const field of ["requests", "errors"] as const) {
      if (typeof item[field] !== "number" || !Number.isSafeInteger(item[field]) || item[field] < 0) {
        throw new DatasetError(`${prefix} field ${field} must be a non-negative safe integer.`);
      }
    }
    if (item.p95_ms !== null && (typeof item.p95_ms !== "number" || !Number.isFinite(item.p95_ms) || item.p95_ms < 0)) {
      throw new DatasetError(`${prefix} field p95_ms must be null or a non-negative finite number.`);
    }
    if (typeof item.cost_usd !== "number" || !Number.isFinite(item.cost_usd)) {
      throw new DatasetError(`${prefix} field cost_usd must be a finite number.`);
    }

    return item as unknown as UsageRecord;
  });
}

export async function loadUsageData(filePath = datasetPath): Promise<UsageRecord[]> {
  let contents: string;
  try {
    contents = await readFile(filePath, "utf8");
  } catch {
    throw new DatasetError(`Could not read the usage dataset at ${filePath}.`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(contents) as unknown;
  } catch {
    throw new DatasetError("The usage dataset is not valid JSON.");
  }
  return validateUsageData(parsed);
}
