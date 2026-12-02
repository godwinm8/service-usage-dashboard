interface ServiceFilterProps { services: string[]; value: string; onChange: (value: string) => void }

export function ServiceFilter({ services, value, onChange }: ServiceFilterProps) {
  return (
    <label className="flex w-full flex-col gap-2 text-xs font-semibold text-muted sm:w-64">
      Filter by service
      <select value={value} onChange={(event) => onChange(event.target.value)} className="h-11 rounded-xl border border-line bg-white px-3 text-sm font-medium text-ink shadow-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10">
        <option value="">All services</option>
        {services.map((service) => <option key={service} value={service}>{service}</option>)}
      </select>
    </label>
  );
}
