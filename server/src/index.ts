import { createApp } from "./app";
import { cleanUsageData } from "./cleaning/usageData";
import { loadUsageData } from "./data/loadUsage";

const port = Number(process.env.PORT ?? 3001);

async function start(): Promise<void> {
  const originalRecords = await loadUsageData();
  const cleanedData = cleanUsageData(originalRecords);
  const app = createApp(cleanedData);

  app.listen(port, "0.0.0.0", () => {
    console.log(`Service usage API listening on http://localhost:${port}`);
  });
}

start().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown startup error.";
  console.error(`Could not start service usage API: ${message}`);
  process.exitCode = 1;
});
