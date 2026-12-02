import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { UsageRecord } from "../types/api";

interface DailyUsage { date: string; requests: number; errors: number }
function aggregateByDate(records: UsageRecord[]): DailyUsage[] {
  const daily = new Map<string, DailyUsage>();
  for (const record of records) {
    const current = daily.get(record.date) ?? { date: record.date, requests: 0, errors: 0 };
    current.requests += record.requests;
    current.errors += record.errors;
    daily.set(record.date, current);
  }
  return [...daily.values()].sort((a, b) => a.date.localeCompare(b.date));
}
const numberFormat = new Intl.NumberFormat("en-US");

export function UsageTrendChart({ records }: { records: UsageRecord[] }) {
  const data = aggregateByDate(records);
  return (
    <section className="panel-card">
      <div className="panel-heading"><div><h2 className="section-title">Daily usage trend</h2><p className="section-subtitle">Request and error volume by day</p></div><span className="chart-period">Daily</span></div>
      {data.length === 0 ? <div className="chart-empty">No daily usage data available.</div> : (
        <div className="chart-wrap h-[300px]"><ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 12, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="#edf1f6" vertical={false} />
            <XAxis dataKey="date" tickFormatter={(date: string) => date.slice(5)} tickLine={false} axisLine={false} tick={{ fill: "#8793a5", fontSize: 11 }} minTickGap={24} />
            <YAxis tickFormatter={(value: number) => numberFormat.format(value)} tickLine={false} axisLine={false} width={54} tick={{ fill: "#8793a5", fontSize: 11 }} />
            <Tooltip labelFormatter={(label) => `Date: ${label}`} formatter={(value) => numberFormat.format(Number(value))} contentStyle={{ borderRadius: 12, borderColor: "#e6ebf2", boxShadow: "0 8px 24px rgba(23,36,58,.08)" }} />
            <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: "#66758b", paddingTop: 12 }} />
            <Line type="monotone" dataKey="requests" name="Requests" stroke="#3769e8" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
            <Line type="monotone" dataKey="errors" name="Errors" stroke="#e59b34" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer></div>
      )}
    </section>
  );
}
