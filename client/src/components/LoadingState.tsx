export function LoadingState() {
  return (
    <div className="space-y-6" aria-label="Loading dashboard" aria-live="polite">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="skeleton h-36" />)}</div>
      <div className="grid gap-5 xl:grid-cols-2">{[1, 2].map((item) => <div key={item} className="skeleton h-[390px]" />)}</div>
      <div className="skeleton h-60" />
    </div>
  );
}
