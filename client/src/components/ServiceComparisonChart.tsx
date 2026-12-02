import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { UsageRecord } from "../types/api";

interface ServiceUsage { service: string; requests: number }
function aggregateByService(records: UsageRecord[]): ServiceUsage[] {
  const totals = new Map<string, number>();
  for (const record of records) totals.set(record.service, (totals.get(record.service) ?? 0) + record.requests);
  return [...totals.entries()].map(([service, requests]) => ({ service, requests })).sort((a, b) => b.requests - a.requests);
}

export function ServiceComparisonChart({ records }: { records: UsageRecord[] }) {
  const data = aggregateByService(records);
  return (
    <section className="panel-card">
      <div className="panel-heading"><div><h2 className="section-title">Service usage comparison</h2><p className="section-subtitle">Total requests by service</p></div></div>
      {data.length === 0 ? <div className="chart-empty">No service usage data available.</div> : (
        <div className="chart-wrap h-[300px]"><ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, left: 8, bottom: 0 }}>
            <CartesianGrid stroke="#edf1f6" horizontal={false} />
            <XAxis type="number" tickFormatter={(value: number) => new Intl.NumberFormat("en", { notation: "compact" }).format(value)} tickLine={false} axisLine={false} tick={{ fill: "#8793a5", fontSize: 11 }} />
            <YAxis type="category" dataKey="service" width={112} tickLine={false} axisLine={false} tick={{ fill: "#66758b", fontSize: 11 }} />
            <Tooltip formatter={(value) => new Intl.NumberFormat("en-US").format(Number(value))} contentStyle={{ borderRadius: 12, borderColor: "#e6ebf2", boxShadow: "0 8px 24px rgba(23,36,58,.08)" }} />
            <Bar dataKey="requests" name="Requests" fill="#3769e8" radius={[0, 6, 6, 0]} barSize={18} />
          </BarChart>
        </ResponsiveContainer></div>
      )}
    </section>
  );
}
