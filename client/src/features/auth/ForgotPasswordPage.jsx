import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { authApi } from "../../api/auth.api";
import { getApiErrorMessage } from "../../api/axios";
import { Button } from "../../components/ui/Button";
import { ErrorAlert } from "../../components/ui/ErrorAlert";
import { AuthLayout } from "./components/AuthLayout";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState("");
  const [devResetUrl, setDevResetUrl] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await authApi.forgotPassword(email.trim());
      setMessage(res.message);
      setDevResetUrl(res.devResetUrl || "");
      setSubmitted(true);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to process password reset request"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      headline="Recover access to your account"
      subheadline="We will send a secure 15-minute reset link to your registered email address."
    >
      <div>
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#F97316]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to sign in
        </Link>

        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Forgot your password?
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Enter the email associated with your FoodHub account.
        </p>

        <ErrorAlert message={error} className="mt-5" />

        {submitted ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-semibold">Check your inbox</p>
                  <p className="mt-1 text-emerald-700">{message}</p>
                </div>
              </div>
            </div>

            {devResetUrl && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                <p className="font-semibold">Local Dev Preview (SMTP not configured in .env):</p>
                <p className="mt-1 break-all text-amber-800">{devResetUrl}</p>
                <a
                  href={devResetUrl}
                  className="mt-3 inline-block rounded-xl bg-[#F97316] px-4 py-2 text-xs font-semibold text-white hover:bg-[#EA580C]"
                >
                  Open Reset Password Page
                </a>
              </div>
            )}

            <Button
              variant="secondary"
              className="w-full"
              onClick={() => {
                setSubmitted(false);
                setDevResetUrl("");
              }}
            >
              Try another email
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <label className="block space-y-1.5">
              <span className="block text-sm font-medium text-slate-700">Email address</span>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20"
                />
              </div>
            </label>

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? "Sending reset link..." : "Send reset link"}
            </Button>
          </form>
        )}
      </div>
    </AuthLayout>
  );
}
