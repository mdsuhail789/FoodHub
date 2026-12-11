import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, KeyRound } from "lucide-react";
import { authApi } from "../../api/auth.api";
import { getApiErrorMessage } from "../../api/axios";
import { Button } from "../../components/ui/Button";
import { ErrorAlert } from "../../components/ui/ErrorAlert";
import { AuthLayout } from "./components/AuthLayout";
import { PasswordInput } from "./components/PasswordInput";

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("Missing password reset token. Please request a new reset link.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await authApi.resetPassword({ token, password });
      navigate("/login", {
        replace: true,
        state: { successMessage: res.message || "Password reset successfully. Please sign in." },
      });
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to reset password"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      headline="Set a new password"
      subheadline="Choose a strong password to keep your FoodHub account secure."
    >
      <div>
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#F97316]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to sign in
        </Link>

        <div className="mt-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#F97316]">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Reset password
            </h1>
            <p className="text-sm text-slate-500">Create a new password for your account.</p>
          </div>
        </div>

        {!token && (
          <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            This reset link is missing a token.{" "}
            <Link to="/forgot-password" className="font-semibold underline">
              Request a new link
            </Link>
            .
          </div>
        )}

        <ErrorAlert message={error} className="mt-5" />

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <PasswordInput
            label="New Password"
            autoComplete="new-password"
            placeholder="Min. 6 characters"
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <PasswordInput
            label="Confirm New Password"
            autoComplete="new-password"
            placeholder="Re-enter new password"
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={submitting || !token}
          >
            {submitting ? "Updating password..." : "Update password"}
          </Button>
        </form>
      </div>
    </AuthLayout>
  );
}
