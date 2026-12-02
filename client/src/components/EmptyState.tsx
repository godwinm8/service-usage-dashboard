export function EmptyState() {
  return (
    <div className="panel-card flex min-h-64 flex-col items-center justify-center px-6 text-center">
      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-xl text-brand">↗</span>
      <h2 className="text-base font-semibold text-ink">No usage records found</h2>
      <p className="mt-1 max-w-sm text-sm text-muted">There is no dashboard data for the current service selection.</p>
    </div>
  );
}
