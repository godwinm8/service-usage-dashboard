import express, { Express } from "express";
import { createUsageRouter } from "./routes/usageRoutes";
import { CleanedUsageData } from "./types/usage";
import { errorHandler } from "./utils/errors";

export function createApp(data: CleanedUsageData): Express {
  const app = express();
  app.use(express.json());
  app.use("/api", createUsageRouter(data));
  app.use((_request, response) => {
    response.status(404).json({ error: "API route not found." });
  });
  app.use(errorHandler);
  return app;
}
