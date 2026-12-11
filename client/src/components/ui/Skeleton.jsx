export function CardGridSkeleton({ count = 6, colsClass = "sm:grid-cols-2 lg:grid-cols-3" }) {
  return (
    <div className={`grid grid-cols-1 gap-5 ${colsClass}`} aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse overflow-hidden rounded-2xl border border-orange-100/80 bg-white p-4 shadow-sm"
        >
          <div className="h-32 rounded-xl bg-orange-100/50" />
          <div className="mt-4 h-4 w-3/4 rounded-md bg-slate-200" />
          <div className="mt-2 h-3 w-1/2 rounded-md bg-slate-100" />
          <div className="mt-4 flex gap-2">
            <div className="h-6 w-16 rounded-full bg-orange-50" />
            <div className="h-6 w-20 rounded-full bg-orange-50" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton({ count = 4 }) {
  return (
    <div className="space-y-4" aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse rounded-2xl border border-orange-100/80 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2 flex-1">
              <div className="h-4 w-1/3 rounded bg-slate-200" />
              <div className="h-3 w-1/4 rounded bg-slate-100" />
            </div>
            <div className="flex gap-2">
              <div className="h-6 w-16 rounded-full bg-blue-50" />
              <div className="h-6 w-16 rounded-full bg-amber-50" />
            </div>
          </div>
          <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
            <div className="h-3 w-2/3 rounded bg-slate-100" />
            <div className="h-3 w-1/2 rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ChartGridSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2" aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse rounded-2xl border border-orange-100/80 bg-white p-5 shadow-sm"
        >
          <div className="h-4 w-40 rounded bg-slate-200" />
          <div className="mt-2 h-3 w-28 rounded bg-slate-100" />
          <div className="mt-5 h-56 rounded-xl bg-orange-50/70" />
        </div>
      ))}
    </div>
  );
}
