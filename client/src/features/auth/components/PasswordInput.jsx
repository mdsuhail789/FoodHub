import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export function PasswordInput({ label, rightSlot, className = "", ...props }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-1.5">
      {(label || rightSlot) && (
        <div className="flex items-center justify-between gap-2">
          {label && <span className="block text-sm font-medium text-slate-700">{label}</span>}
          {rightSlot}
        </div>
      )}
      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          className={`w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-3.5 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 ${className}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-[#F97316] cursor-pointer"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
