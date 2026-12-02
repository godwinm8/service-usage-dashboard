interface ErrorStateProps { message: string; onRetry: () => void }

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 sm:p-8" role="alert">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="font-semibold text-rose-900">Couldn’t load dashboard data</p><p className="mt-1 text-sm text-rose-800">{message}</p></div>
        <button onClick={onRetry} className="rounded-xl bg-rose-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-800">Try again</button>
      </div>
    </div>
  );
}
