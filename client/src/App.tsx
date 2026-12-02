import { useMemo, useState } from "react";
import { DataQualityPanel } from "./components/DataQualityPanel";
import { DashboardHeader } from "./components/DashboardHeader";
import { EmptyState } from "./components/EmptyState";
import { ErrorState } from "./components/ErrorState";
import { LoadingState } from "./components/LoadingState";
import { MetricCard } from "./components/MetricCard";
import { ServiceComparisonChart } from "./components/ServiceComparisonChart";
import { ServiceFilter } from "./components/ServiceFilter";
import { UsageTrendChart } from "./components/UsageTrendChart";
import { useDashboardData } from "./hooks/useDashboardData";

const numberFormat = new Intl.NumberFormat("en-US");
const usdFormat = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

export default function App() {
  const [service, setService] = useState("");
  const { data, loading, error, reload } = useDashboardData(service);
  const errorRate = useMemo(() => {
    if (!data || data.summary.totalRequests === 0) return 0;
    return (data.summary.totalErrors / data.summary.totalRequests) * 100;
  }, [data]);

  return (
    <main className="min-h-screen bg-canvas px-4 py-6 text-ink sm:px-6 sm:py-9 lg:px-10">
      <div className="mx-auto max-w-[1440px]">
        <DashboardHeader serviceCount={data?.summary.serviceCount ?? 0} recordCount={data?.summary.recordCount ?? 0} apiHealthy={data?.health.status === "ok"} />
        <div className="my-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="eyebrow">Performance snapshot</p><h2 className="mt-1 text-lg font-semibold text-ink">Usage overview</h2></div>
          <ServiceFilter services={data?.services.services ?? []} value={service} onChange={setService} />
        </div>

        {loading && !data ? <LoadingState /> : error ? <ErrorState message={error} onRetry={() => void reload()} /> : data && data.usage.records.length === 0 ? <EmptyState /> : data && (
          <div className="space-y-5">
            {loading && <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-medium text-blue-800" role="status">Updating dashboard for the selected service…</div>}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Key performance indicators">
              <MetricCard label="Total Requests" value={numberFormat.format(data.summary.totalRequests)} hint={`${numberFormat.format(data.summary.recordCount)} daily records in view`} accent="blue" icon="↗" />
              <MetricCard label="Error Rate" value={`${errorRate.toFixed(2)}%`} hint={`${numberFormat.format(data.summary.totalErrors)} errors across the selected view`} accent="amber" icon="!" />
              <MetricCard label="Total Cost (USD)" value={usdFormat.format(data.summary.validCostTotalUsd)} hint="Valid costs only; negative-cost records are excluded" accent="teal" icon="$" />
            </section>
            <section className="grid gap-5 xl:grid-cols-2" aria-label="Usage charts">
              <UsageTrendChart records={data.usage.records} />
              <ServiceComparisonChart records={data.usage.records} />
            </section>
            <DataQualityPanel summary={data.summary} />
            <footer className="flex flex-col gap-1 pb-2 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
              <span>Average p95 latency: {data.summary.averageP95Ms === null ? "Unavailable" : `${data.summary.averageP95Ms.toFixed(1)} ms`}</span>
              <span>Usage data is served by the connected operations API.</span>
            </footer>
          </div>
        )}
      </div>
    </main>
  );
}
