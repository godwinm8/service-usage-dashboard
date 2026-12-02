import type { SummaryResponse } from "../types/api";

interface QualityItemProps { label: string; count: number; tone: "amber" | "red" | "blue" | "slate"; detail: string }
const tones = {
  amber: "border-amber-200 bg-amber-50 text-amber-800",
  red: "border-rose-200 bg-rose-50 text-rose-800",
  blue: "border-blue-200 bg-blue-50 text-blue-800",
  slate: "border-line bg-slate-50 text-slate-700",
};

function QualityItem({ label, count, tone, detail }: QualityItemProps) {
  return (
    <div className={`flex items-start gap-3 rounded-xl border p-4 ${tones[tone]}`}>
      <span className="mt-0.5 flex h-7 min-w-7 items-center justify-center rounded-lg bg-white/80 px-1 text-sm font-bold">{count}</span>
      <div className="min-w-0"><p className="text-sm font-semibold">{label}</p><p className="mt-1 text-xs leading-5 opacity-80">{detail}</p></div>
    </div>
  );
}

function formatUsd(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

export function DataQualityPanel({ summary }: { summary: SummaryResponse }) {
  return (
    <section className="panel-card">
      <div className="panel-heading"><div><h2 className="section-title">Data quality</h2><p className="section-subtitle">Items to keep in view while interpreting usage</p></div><span className="quality-badge">Quality checks</span></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <QualityItem label="Missing latency values" count={summary.missingP95Count} tone={summary.missingP95Count ? "amber" : "slate"} detail="p95 latency is unavailable for these records; it is not treated as zero." />
        <QualityItem label="Duplicate records removed" count={summary.exactDuplicatesRemoved} tone="blue" detail="Dataset-wide count reported by the backend cleaning step." />
        <QualityItem label="Conflicting records" count={summary.conflictingRecords.length} tone={summary.conflictingRecords.length ? "red" : "slate"} detail={summary.conflictingRecords.length ? summary.conflictingRecords.map((group) => group.key).join(" · ") : "No conflicting date, service, and region groups."} />
        <QualityItem label="Invalid cost records" count={summary.excludedNegativeCostRecords.length} tone={summary.excludedNegativeCostRecords.length ? "red" : "slate"} detail={summary.excludedNegativeCostRecords.length ? "Negative costs are excluded from the valid cost total." : "No negative-cost records in this view."} />
      </div>
      {summary.excludedNegativeCostRecords.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-xl border border-rose-100">
          <table className="w-full min-w-[440px] text-left text-xs">
            <thead className="bg-rose-50 text-rose-800"><tr><th className="px-4 py-3 font-semibold">Date</th><th className="px-4 py-3 font-semibold">Service</th><th className="px-4 py-3 font-semibold">Region</th><th className="px-4 py-3 text-right font-semibold">Excluded cost</th></tr></thead>
            <tbody className="divide-y divide-rose-100 bg-white">
              {summary.excludedNegativeCostRecords.map((record, index) => (
                <tr key={`${record.date}-${record.service}-${record.region}-${index}`} className="text-ink">
                  <td className="px-4 py-3">{record.date}</td><td className="px-4 py-3">{record.service}</td><td className="px-4 py-3">{record.region}</td><td className="px-4 py-3 text-right font-semibold">{formatUsd(record.cost_usd)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
