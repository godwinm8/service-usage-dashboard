interface DashboardHeaderProps { serviceCount: number; recordCount: number; apiHealthy: boolean }

export function DashboardHeader({ serviceCount, recordCount, apiHealthy }: DashboardHeaderProps) {
  return (
    <header className="flex flex-col gap-5 border-b border-line pb-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand"><span className="h-2 w-2 rounded-full bg-brand" />Operations overview</div>
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[30px]">Service Usage Dashboard</h1>
        <p className="mt-1 text-sm text-muted">Usage, reliability, and cost across your services.</p>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-muted">
        <span className="rounded-lg border border-line bg-white px-3 py-2">{recordCount.toLocaleString()} records</span>
        <span className="rounded-lg border border-line bg-white px-3 py-2">{serviceCount} services</span>
        <span className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2"><span className={`h-2 w-2 rounded-full ${apiHealthy ? "bg-emerald-500" : "bg-rose-500"}`} />API {apiHealthy ? "connected" : "unavailable"}</span>
      </div>
    </header>
  );
}
