import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { cleanUsageData } from "../src/cleaning/usageData";
import { createApp } from "../src/app";

test("API routes take priority and unknown browser routes receive the React entry point", async () => {
  const frontendBuildPath = await mkdtemp(path.join(os.tmpdir(), "service-usage-frontend-"));
  await writeFile(path.join(frontendBuildPath, "index.html"), "<!doctype html><main>dashboard shell</main>");
  await writeFile(path.join(frontendBuildPath, "app.js"), "window.dashboardLoaded = true;");

  const data = cleanUsageData([{
    date: "2026-10-01",
    service: "api",
    region: "us-east-1",
    requests: 10,
    errors: 1,
    p95_ms: null,
    cost_usd: 1.25,
  }]);
  const server = createServer(createApp(data, frontendBuildPath));

  try {
    await new Promise<void>((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", resolve);
    });
    const address = server.address();
    assert.ok(address && typeof address !== "string");
    const baseUrl = `http://127.0.0.1:${address.port}`;

    const health = await fetch(`${baseUrl}/api/health`);
    assert.equal(health.status, 200);
    assert.deepEqual(await health.json(), { status: "ok" });

    const unknownApi = await fetch(`${baseUrl}/api/unknown`, { headers: { Accept: "text/html" } });
    assert.equal(unknownApi.status, 404);
    assert.deepEqual(await unknownApi.json(), { error: "API route not found." });

    const staticAsset = await fetch(`${baseUrl}/app.js`);
    assert.equal(staticAsset.status, 200);
    assert.equal(await staticAsset.text(), "window.dashboardLoaded = true;");

    const frontendRoute = await fetch(`${baseUrl}/services/detail`, { headers: { Accept: "text/html" } });
    assert.equal(frontendRoute.status, 200);
    assert.match(await frontendRoute.text(), /dashboard shell/);

    const nonHtmlMiss = await fetch(`${baseUrl}/missing.js`, { headers: { Accept: "application/javascript" } });
    assert.equal(nonHtmlMiss.status, 404);
    assert.deepEqual(await nonHtmlMiss.json(), { error: "Route not found." });
  } finally {
    await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    await rm(frontendBuildPath, { recursive: true, force: true });
  }
});
