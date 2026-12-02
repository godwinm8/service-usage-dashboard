# Service Usage Dashboard

A full-stack operations dashboard for exploring service requests, errors, costs, and data quality. The React frontend reads live responses from a TypeScript and Express API, which loads the provided usage dataset from the project root.

## 1. Project Overview

The dashboard summarizes daily service usage and lets you filter the data by service. It includes request and error trends, a service comparison, cost and error-rate KPIs, and data-quality details.

## 2. Features

- Responsive operations dashboard with request, error-rate, and valid-cost KPI cards.
- Daily request and error trend chart and service-wise request comparison chart.
- Service filter that updates the usage and summary views.
- Data-quality information for missing latency values, removed exact duplicates, conflicting records, and negative-cost records.
- Loading, empty, and API error states.
- REST API with health, usage, services, and summary endpoints.

## Dashboard Preview

![Service Usage Dashboard preview](dashboard-preview.png)

## 3. Technologies Used

- **Backend:** Node.js, Express, TypeScript
- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Charts and API client:** Recharts, Axios
- **Development tooling:** npm workspaces, concurrently

## 4. Project Structure

```text
.
├── client/                  # React and Vite frontend
│   └── src/
│       ├── api/              # Axios API functions
│       ├── components/       # Dashboard UI and charts
│       ├── hooks/            # Dashboard data loading
│       └── types/            # Frontend API response types
├── server/                  # Express and TypeScript API
│   ├── src/
│   │   ├── cleaning/         # Dataset normalization and summaries
│   │   ├── data/             # Dataset loading and validation
│   │   ├── routes/           # API endpoints
│   │   └── types/            # Backend data interfaces
│   └── tests/                # Data-cleaning and summary tests
├── service-usage.json        # Original dataset, read by the backend
├── package.json              # Root workspace scripts and tooling
└── README.md
```

## 5. Installation

Use a current Node.js and npm installation. From the project root, install the root tooling and workspace dependencies:

```bash
npm install
```

The original `service-usage.json` file must remain in the project root. The backend reads and validates it at startup; it does not modify the file.

## 6. Running the Application

From the project root, start both the backend and frontend with:

```bash
npm run dev
```

The backend listens on `http://localhost:3001`. Vite serves the frontend at `http://localhost:5173` by default (or another available port) and proxies local `/api` requests to the backend.

## 7. Build and Test

Build both the backend and frontend:

```bash
npm run build
```

Run the backend data-cleaning and summary tests:

```bash
npm test
```

## 8. API Endpoints

The API base path is `/api`.

| Method | Endpoint | Response |
| --- | --- | --- |
| `GET` | `/api/health` | Health status, `{ "status": "ok" }` |
| `GET` | `/api/usage` | Usage records, record count, and data-quality details |
| `GET` | `/api/services` | Available normalized service names |
| `GET` | `/api/summary` | Request, error, latency, cost, and data-quality summary |

`/api/usage`, `/api/services`, and `/api/summary` accept an optional `service` query parameter. For example, `/api/summary?service=payments-api` returns the summary for that service. Service names are trimmed and matched case-insensitively. An empty or unknown service value returns an HTTP 400 error.

## 9. Data Quality Handling

- Service names are trimmed and converted to lowercase.
- Exact duplicate records are removed by comparing all seven dataset fields. The API reports the number removed across the full dataset.
- Records that share a date, normalized service, and region but have different metric values are preserved and reported as conflicts.
- A `null` `p95_ms` remains missing. It is excluded from the average latency calculation and is never treated as zero.
- Negative-cost records are retained in the API's excluded-record details and omitted from valid cost totals.
- The backend validates the dataset's JSON structure, required fields, dates, and metric values before starting the API.

When a service filter is active, the summary metrics and relevant data-quality records are filtered by that service. The duplicate-removal count remains dataset-wide because it is reported by the backend cleaning step for the full input dataset.
