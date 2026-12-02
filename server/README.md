# Service Usage API

Beginner-friendly Express and TypeScript backend for the service usage dashboard. The API reads `service-usage.json` from the project root and never writes to it.

## Run it

From the `server` directory:

```powershell
npm install
npm run dev
```

The API listens on port 3001 by default. Set `PORT` to use another port. For a compiled run, use `npm run build` followed by `npm start`.

## Test

```powershell
npm test
```

## Endpoints

- `GET /api/health` — server health.
- `GET /api/usage` — records and data-quality details.
- `GET /api/services` — normalized service names.
- `GET /api/summary` — aggregate metrics.

Add `?service=payments-api` to usage, services, or summary to filter by a normalized service name. Unknown service names return HTTP 400.

Summary `validCostTotalUsd` excludes negative-cost records and `excludedNegativeCostRecords` lists the excluded records. `conflictingRecords` reports rows with the same date, normalized service, and region but different metric values. Null `p95_ms` values remain null; average latency uses only records with a present value.
