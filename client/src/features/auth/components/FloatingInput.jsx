import { forwardRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export const FloatingInput = forwardRef(function FloatingInput(
  {
    id,
    label,
    type = "text",
    value,
    onChange,
    error,
    rightAction,
    className = "",
    ...props
  },
  ref
) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const resolvedType = isPassword ? (showPassword ? "text" : "password") : type;

  return (
    <div className="space-y-1">
      <div className="relative">
        <input
          ref={ref}
          id={id}
          type={resolvedType}
          value={value}
          onChange={onChange}
          placeholder=" "
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`peer h-14 w-full rounded-xl border bg-white px-4 pt-5 pb-1.5 text-sm font-medium text-[#1F2937] outline-none transition-colors ${
            isPassword ? "pr-12" : "pr-4"
          } ${
            error
              ? "border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-500/20"
              : "border-zinc-300 focus:border-[#E11D48] focus:ring-2 focus:ring-[#E11D48]/20"
          } ${className}`}
          {...props}
        />
        <label
          htmlFor={id}
          className={`pointer-events-none absolute left-4 top-2 origin-left text-[11px] font-semibold transition-all duration-150 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm peer-placeholder-shown:font-medium peer-focus:top-2 peer-focus:translate-y-0 peer-focus:text-[11px] peer-focus:font-semibold ${
            error
              ? "text-red-600 peer-placeholder-shown:text-red-500 peer-focus:text-red-600"
              : "text-zinc-500 peer-placeholder-shown:text-zinc-500 peer-focus:text-[#E11D48]"
          }`}
        >
          {label}
        </label>

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-zinc-500 transition-colors hover:text-[#E11D48] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/30 cursor-pointer"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>

      <div className="flex items-start justify-between gap-2">
        {error ? (
          <p id={`${id}-error`} className="text-xs font-medium text-red-600">
            {error}
          </p>
        ) : (
          <span />
        )}
        {rightAction}
      </div>
    </div>
  );
});
