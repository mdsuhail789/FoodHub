import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, Info, Loader2 } from "lucide-react";
import { authApi } from "../../api/auth.api";
import { getApiErrorMessage } from "../../api/axios";
import { FoodHubAuthLayout } from "./components/FoodHubAuthLayout";
import { GoogleAuthButton } from "./components/GoogleAuthButton";
import { OtpVerificationStep } from "./components/OtpVerificationStep";
import { useAuth } from "./useAuth";

const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;

export function LoginPage() {
  const { verifyOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const phoneInputRef = useRef(null);

  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [step, setStep] = useState("input"); // "input" | "otp"
  const [sendingOtp, setSendingOtp] = useState(false);
  const [otpSubmitting, setOtpSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [otpSuccess, setOtpSuccess] = useState("");
  const [devOtp, setDevOtp] = useState("");
  const [googleNotice, setGoogleNotice] = useState("");

  const isPhoneValid = INDIAN_PHONE_REGEX.test(phone);

  useEffect(() => {
    if (step === "input") {
      const timer = setTimeout(() => phoneInputRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
  }, [step]);

  function handlePhoneChange(e) {
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
    setPhone(digitsOnly);
    if (phoneError) setPhoneError("");
    if (error) setError("");
    if (googleNotice) setGoogleNotice("");
  }

  async function requestOtp() {
    setError("");
    setGoogleNotice("");
    if (!INDIAN_PHONE_REGEX.test(phone)) {
      setPhoneError("Enter a valid 10-digit Indian mobile number starting with 6–9");
      return;
    }

    setSendingOtp(true);
    try {
      const data = await authApi.sendOtp({ phone, mode: "login" });
      setDevOtp(data.devOtp || "");
      setOtpSuccess(data.message || `6-digit OTP sent to +91 ${phone}`);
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
      const user = await verifyOtp({ phone, otp: otpCode });
      const fallback = user.role === "owner" ? "/owner" : "/";
      const redirectTo = location.state?.from?.pathname || fallback;
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, "Invalid or expired OTP"));
    } finally {
      setOtpSubmitting(false);
    }
  }

  function handleGoogleLogin() {
    setError("");
    setGoogleNotice("Google Sign-In requires OAuth configuration on the server. Please log in with your mobile number.");
  }

  return (
    <FoodHubAuthLayout
      activeTab="login"
      title="Welcome back"
      subtitle="Log in with your mobile number to order in minutes."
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
          phone={phone}
          devOtp={devOtp}
          onBack={() => {
            setStep("input");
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
        <form onSubmit={handleSendOtp} noValidate className="space-y-5">
          <div>
            <label
              htmlFor="login-phone"
              className="mb-2 block text-xs font-semibold text-white"
            >
              Mobile number
            </label>
            <div className="flex items-center gap-2.5">
              <div className="flex h-12 shrink-0 items-center justify-center rounded-xl border border-[#26382E] bg-[#141F1A] px-3.5 text-sm font-bold text-white">
                +91
              </div>
              <input
                ref={phoneInputRef}
                id="login-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                value={phone}
                onChange={handlePhoneChange}
                placeholder="10-digit mobile number"
                aria-invalid={Boolean(phoneError)}
                className={`h-12 w-full rounded-xl border bg-[#141F1A] px-4 text-sm font-medium text-white placeholder:text-[#6B7C73] outline-none transition-colors ${
                  phoneError
                    ? "border-red-500 focus:border-red-400"
                    : "border-[#26382E] focus:border-[#FACC15]"
                }`}
              />
            </div>
            {phoneError && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
                {phoneError}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={!isPhoneValid || sendingOtp}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#FACC15] text-sm font-bold text-[#0A110E] shadow-sm transition-colors hover:bg-[#EAB308] focus:outline-none focus:ring-2 focus:ring-[#FACC15]/40 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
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

          <GoogleAuthButton label="Continue with Google" onClick={handleGoogleLogin} />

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
