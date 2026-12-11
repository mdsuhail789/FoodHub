const VARIANTS = {
  primary:
    "bg-[#F97316] text-white hover:bg-[#EA580C] shadow-sm hover:shadow disabled:bg-[#F97316]/50",
  secondary:
    "bg-white text-slate-800 border border-slate-200 hover:border-orange-300 hover:bg-orange-50/50",
  dark:
    "bg-slate-900 text-white hover:bg-slate-800 shadow-sm",
  ghost:
    "bg-transparent text-slate-700 hover:bg-orange-50 hover:text-[#F97316]",
  danger:
    "bg-red-600 text-white hover:bg-red-700 shadow-sm",
};

const SIZES = {
  sm: "px-3.5 py-1.5 text-xs",
  md: "px-4 py-2.5 text-sm",
  lg: "px-6 py-3 text-sm",
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-150 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
