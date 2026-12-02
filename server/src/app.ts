import express, { Express } from "express";
import { existsSync } from "node:fs";
import path from "node:path";
import { createUsageRouter } from "./routes/usageRoutes";
import { CleanedUsageData } from "./types/usage";
import { errorHandler } from "./utils/errors";

export function createApp(
  data: CleanedUsageData,
  frontendBuildPath = path.resolve(process.cwd(), "../client/dist"),
): Express {
  const app = express();
  app.use(express.json());
  app.use("/api", createUsageRouter(data));

  // Keep unknown API paths as JSON 404s before the frontend fallback.
  app.use("/api", (_request, response) => {
    response.status(404).json({ error: "API route not found." });
  });

  const frontendIndexPath = path.join(frontendBuildPath, "index.html");
  if (existsSync(frontendIndexPath)) {
    app.use(express.static(frontendBuildPath));

    // Browser navigation paths belong to the React app; API and asset misses do not.
    app.get(/.*/, (request, response, next) => {
      if (!request.get("accept")?.toLowerCase().includes("text/html")) {
        next();
        return;
      }
      response.sendFile(frontendIndexPath, (error) => {
        if (error) next(error);
      });
    });
  }

  app.use((_request, response) => {
    response.status(404).json({ error: "Route not found." });
  });
  app.use(errorHandler);
  return app;
}
