import { useEffect, useRef, useState } from "react";
import { ArrowLeft, CheckCircle2, Loader2, RefreshCw } from "lucide-react";

export function OtpVerificationStep({
  phone,
  devOtp,
  onBack,
  onVerify,
  onResend,
  submitting,
  error,
  successMessage,
}) {
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const inputRefs = useRef([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const otpValue = digits.join("");
  const isComplete = otpValue.length === 6;

  function handleDigitChange(index, rawValue) {
    const clean = rawValue.replace(/\D/g, "");
    if (!clean) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    if (clean.length > 1) {
      const sliced = clean.slice(0, 6).split("");
      setDigits((prev) => {
        const next = [...prev];
        sliced.forEach((char, i) => {
          if (index + i < 6) next[index + i] = char;
        });
        return next;
      });
      const focusIdx = Math.min(5, index + sliced.length);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    setDigits((prev) => {
      const next = [...prev];
      next[index] = clean;
      return next;
    });
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index, e) {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handleResendClick() {
    if (secondsLeft > 0) return;
    setDigits(["", "", "", "", "", ""]);
    setSecondsLeft(30);
    onResend?.();
    inputRefs.current[0]?.focus();
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!isComplete || submitting) return;
    onVerify(otpValue);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#94A39B] transition-colors hover:text-[#FACC15] cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Change mobile number (+91 {phone})
      </button>

      <div>
        <h2 className="text-lg font-bold text-white">Enter 6-digit OTP</h2>
        <p className="mt-1 text-xs text-[#94A39B]">
          We sent a verification code to{" "}
          <span className="font-semibold text-white">+91 {phone}</span>
        </p>
      </div>

      {devOtp && (
        <div className="flex items-center justify-between rounded-xl border border-[#FACC15]/30 bg-[#FACC15]/10 px-3.5 py-2.5 text-xs text-[#FDE047]">
          <span>Development OTP</span>
          <span className="font-mono text-sm font-bold tracking-widest">{devOtp}</span>
        </div>
      )}

      {successMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{successMessage}</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-6 gap-2 sm:gap-2.5">
        {digits.map((digit, idx) => (
          <input
            key={idx}
            ref={(el) => {
              inputRefs.current[idx] = el;
            }}
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={digit}
            onChange={(e) => handleDigitChange(idx, e.target.value)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            aria-label={`OTP digit ${idx + 1}`}
            className="h-12 w-full rounded-xl border border-[#26382E] bg-[#141F1A] text-center text-lg font-bold text-white outline-none transition-colors focus:border-[#FACC15] focus:ring-2 focus:ring-[#FACC15]/20 sm:h-14"
          />
        ))}
      </div>

      <div className="flex items-center justify-between text-xs">
        <span className="text-[#94A39B]">Didn&apos;t receive the code?</span>
        <button
          type="button"
          onClick={handleResendClick}
          disabled={secondsLeft > 0}
          className="inline-flex items-center gap-1 font-semibold text-[#FACC15] hover:text-[#EAB308] disabled:cursor-not-allowed disabled:text-[#5B6B62] cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          {secondsLeft > 0 ? `Resend in ${secondsLeft}s` : "Resend OTP"}
        </button>
      </div>

      <button
        type="submit"
        disabled={!isComplete || submitting}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#FACC15] text-sm font-bold text-[#0A110E] shadow-sm transition-colors hover:bg-[#EAB308] focus:outline-none focus:ring-2 focus:ring-[#FACC15]/40 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Verifying OTP...</span>
          </>
        ) : (
          <span>Verify &amp; Continue</span>
        )}
      </button>
    </form>
  );
}
