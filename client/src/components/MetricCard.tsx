interface MetricCardProps { label: string; value: string; hint: string; accent: "blue" | "teal" | "amber"; icon: string }
const accentStyles = { blue: "bg-blue-50 text-brand", teal: "bg-teal-50 text-teal", amber: "bg-amber-50 text-amber-600" };

export function MetricCard({ label, value, hint, accent, icon }: MetricCardProps) {
  return (
    <article className="min-w-0 rounded-2xl border border-line bg-white p-5 shadow-panel sm:p-6">
      <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-medium text-muted">{label}</p><p className="mt-3 break-words text-2xl font-bold tracking-tight text-ink sm:text-[30px]">{value}</p></div><span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg font-semibold ${accentStyles[accent]}`}>{icon}</span></div>
      <p className="mt-3 text-xs text-muted">{hint}</p>
    </article>
  );
}
