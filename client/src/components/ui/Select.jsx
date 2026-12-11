export function Select({ label, children, className = "", ...props }) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="block text-sm font-medium text-slate-700">{label}</span>}
      <select
        className={`w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 ${className}`}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}
