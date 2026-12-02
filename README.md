# Service Usage Dashboard

Full-stack service usage dashboard with an Express and TypeScript API and a React, TypeScript, and Vite frontend.

## Install

Run once from the project root to install the root tool and both workspace applications:

```powershell
npm install
```

The original dataset stays at the project root as `service-usage.json` and is read by the backend.

## Start the full application

From the project root, run:

```powershell
npm run dev
```

This starts both applications together. The backend listens on `http://localhost:3001`; Vite serves the frontend (usually at `http://localhost:5173`) and proxies `/api` requests to the backend.

## Build and test

```powershell
npm run build
npm test
```

The build script builds the backend and frontend. The test script runs the backend data-cleaning and summary tests.
