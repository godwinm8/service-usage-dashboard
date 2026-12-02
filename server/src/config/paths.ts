import path from "node:path";

// npm scripts run from the server directory; the original dataset is one level above it.
export const datasetPath = path.resolve(process.cwd(), "..", "service-usage.json");
