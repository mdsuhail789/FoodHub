import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Info, Loader2 } from "lucide-react";
import { authApi } from "../../api/auth.api";
import { getApiErrorMessage } from "../../api/axios";
import { FoodHubAuthLayout } from "./components/FoodHubAuthLayout";
import { GoogleAuthButton } from "./components/GoogleAuthButton";
import { OtpVerificationStep } from "./components/OtpVerificationStep";
import { useAuth } from "./useAuth";

const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterPage() {
  const { verifyOtp } = useAuth();
  const navigate = useNavigate();
  const nameInputRef = useRef(null);

  const [step, setStep] = useState("input"); // "input" | "otp"
  const [sendingOtp, setSendingOtp] = useState(false);
  const [otpSubmitting, setOtpSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [otpSuccess, setOtpSuccess] = useState("");
  const [devOtp, setDevOtp] = useState("");
  const [googleNotice, setGoogleNotice] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    referralCode: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});

  const isFormValid =
    form.name.trim().length >= 2 &&
    INDIAN_PHONE_REGEX.test(form.phone) &&
    (!form.email.trim() || EMAIL_REGEX.test(form.email.trim()));

  useEffect(() => {
    if (step === "input") {
      const timer = setTimeout(() => nameInputRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
  }, [step]);

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
    if (error) setError("");
    if (googleNotice) setGoogleNotice("");
  }

  function handlePhoneChange(e) {
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
    handleChange("phone", digitsOnly);
  }

  function validateFields() {
    const next = {};
    if (form.name.trim().length < 2) {
      next.name = "Full name must be at least 2 characters";
    }
    if (form.email.trim() && !EMAIL_REGEX.test(form.email.trim())) {
      next.email = "Please enter a valid email address";
    }
    if (!INDIAN_PHONE_REGEX.test(form.phone)) {
      next.phone = "Enter a valid 10-digit Indian mobile number starting with 6–9";
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  async function requestOtp() {
    setError("");
    setGoogleNotice("");
    if (!validateFields()) return;

    setSendingOtp(true);
    try {
      const data = await authApi.sendOtp({
        phone: form.phone,
        mode: "register",
        name: form.name.trim(),
        email: form.email.trim() || undefined,
        referralCode: form.referralCode.trim() || undefined,
      });
      setDevOtp(data.devOtp || "");
      setOtpSuccess(data.message || `6-digit OTP sent to +91 ${form.phone}`);
      setStep("otp");
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to send OTP. Please try again."));
    } finally {
      setSendingOtp(false);
    }
  }

  function handleSendOtp(e) {
    e.preventDefault();
    requestOtp();
  }

  async function handleVerifyOtp(otpCode) {
    setError("");
    setOtpSubmitting(true);
    try {
      const user = await verifyOtp({ phone: form.phone, otp: otpCode });
      navigate(user.role === "owner" ? "/owner" : "/", { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, "Invalid or expired OTP"));
    } finally {
      setOtpSubmitting(false);
    }
  }

  function handleGoogleSignup() {
    setError("");
    setGoogleNotice("Google Sign-Up requires OAuth configuration on the server. Please sign up with your mobile number.");
  }

  return (
    <FoodHubAuthLayout
      activeTab="signup"
      title="Create your account"
      subtitle="It takes under a minute. No password needed."
    >
      {googleNotice && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#FACC15]/30 bg-[#FACC15]/10 px-4 py-3 text-xs leading-relaxed text-[#FDE047]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#FACC15]" />
          <span>{googleNotice}</span>
        </div>
      )}

      {error && step === "input" && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {step === "otp" ? (
        <OtpVerificationStep
          phone={form.phone}
          devOtp={devOtp}
          onBack={() => {
            setStep("otp" === step ? "input" : "input");
            setError("");
            setOtpSuccess("");
            setDevOtp("");
          }}
          onVerify={handleVerifyOtp}
          onResend={requestOtp}
          submitting={otpSubmitting}
          error={error}
          successMessage={otpSuccess}
        />
      ) : (
        <form onSubmit={handleSendOtp} noValidate className="space-y-4">
          {/* Full name */}
          <div>
            <label
              htmlFor="register-name"
              className="mb-1.5 block text-xs font-semibold text-white"
            >
              Full name
            </label>
            <input
              ref={nameInputRef}
              id="register-name"
              type="text"
              autoComplete="name"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              placeholder="Aarav Sharma"
              aria-invalid={Boolean(fieldErrors.name)}
              className={`h-12 w-full rounded-xl border bg-[#141F1A] px-4 text-sm font-medium text-white placeholder:text-[#6B7C73] outline-none transition-colors ${
                fieldErrors.name
                  ? "border-red-500 focus:border-red-400"
                  : "border-[#26382E] focus:border-[#FACC15]"
              }`}
            />
            {fieldErrors.name && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
                {fieldErrors.name}
              </p>
            )}
          </div>

          {/* Email (optional, for receipts) */}
          <div>
            <label
              htmlFor="register-email"
              className="mb-1.5 block text-xs font-semibold text-white"
            >
              Email <span className="font-normal text-[#94A39B]">(optional, for receipts)</span>
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => handleChange("email", e.target.value)}
              placeholder="you@example.com"
              aria-invalid={Boolean(fieldErrors.email)}
              className={`h-12 w-full rounded-xl border bg-[#141F1A] px-4 text-sm font-medium text-white placeholder:text-[#6B7C73] outline-none transition-colors ${
                fieldErrors.email
                  ? "border-red-500 focus:border-red-400"
                  : "border-[#26382E] focus:border-[#FACC15]"
              }`}
            />
            {fieldErrors.email && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
                {fieldErrors.email}
              </p>
            )}
          </div>

          {/* Mobile number */}
          <div>
            <label
              htmlFor="register-phone"
              className="mb-1.5 block text-xs font-semibold text-white"
            >
              Mobile number
            </label>
            <div className="flex items-center gap-2.5">
              <div className="flex h-12 shrink-0 items-center justify-center rounded-xl border border-[#26382E] bg-[#141F1A] px-3.5 text-sm font-bold text-white">
                +91
              </div>
              <input
                id="register-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                value={form.phone}
                onChange={handlePhoneChange}
                placeholder="10-digit number"
                aria-invalid={Boolean(fieldErrors.phone)}
                className={`h-12 w-full rounded-xl border bg-[#141F1A] px-4 text-sm font-medium text-white placeholder:text-[#6B7C73] outline-none transition-colors ${
                  fieldErrors.phone
                    ? "border-red-500 focus:border-red-400"
                    : "border-[#26382E] focus:border-[#FACC15]"
                }`}
              />
            </div>
            {fieldErrors.phone && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
                {fieldErrors.phone}
              </p>
            )}
          </div>

          {/* Referral code (optional) */}
          <div>
            <label
              htmlFor="register-referral"
              className="mb-1.5 block text-xs font-semibold text-white"
            >
              Referral code <span className="font-normal text-[#94A39B]">(optional)</span>
            </label>
            <input
              id="register-referral"
              type="text"
              value={form.referralCode}
              onChange={(e) => handleChange("referralCode", e.target.value.toUpperCase())}
              placeholder="Get a discount on your first order"
              className="h-12 w-full rounded-xl border border-[#26382E] bg-[#141F1A] px-4 text-sm font-medium text-white placeholder:text-[#6B7C73] outline-none transition-colors focus:border-[#FACC15]"
            />
          </div>

          <button
            type="submit"
            disabled={!isFormValid || sendingOtp}
            className="mt-1 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#FACC15] text-sm font-bold text-[#0A110E] shadow-sm transition-colors hover:bg-[#EAB308] focus:outline-none focus:ring-2 focus:ring-[#FACC15]/40 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            {sendingOtp ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Sending OTP...</span>
              </>
            ) : (
              <span>Send OTP</span>
            )}
          </button>

          <div className="relative flex items-center py-1">
            <div className="grow border-t border-[#22332A]" />
            <span className="mx-3 shrink text-xs font-medium text-[#6B7C73]">or</span>
            <div className="grow border-t border-[#22332A]" />
          </div>

          <GoogleAuthButton label="Continue with Google" onClick={handleGoogleSignup} />

          <div className="pt-1 text-center">
            <Link
              to="/"
              className="text-xs font-semibold text-[#FACC15] transition-colors hover:text-[#EAB308] hover:underline"
            >
              Skip and browse restaurants
            </Link>
          </div>
        </form>
      )}
    </FoodHubAuthLayout>
  );
}
