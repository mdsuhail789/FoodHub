export function Spinner({ label = "Loading..." }) {
  return (
    <div className="space-y-4 py-4" role="status" aria-label={label}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="animate-pulse overflow-hidden rounded-2xl border border-orange-100/80 bg-white p-4 shadow-sm"
          >
            <div className="h-28 rounded-xl bg-orange-100/60" />
            <div className="mt-4 h-4 w-2/3 rounded bg-slate-200" />
            <div className="mt-2 h-3 w-1/2 rounded bg-slate-100" />
            <div className="mt-4 flex gap-2">
              <div className="h-6 w-16 rounded-full bg-orange-50" />
              <div className="h-6 w-16 rounded-full bg-orange-50" />
            </div>
          </div>
        ))}
      </div>
      <p className="text-center text-xs font-medium text-slate-400">{label}</p>
    </div>
  );
}
