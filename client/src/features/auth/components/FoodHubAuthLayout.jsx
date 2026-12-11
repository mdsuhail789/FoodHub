import { Link, useNavigate } from "react-router-dom";
import { UtensilsCrossed } from "lucide-react";

export function FoodHubAuthLayout({ activeTab = "login", title, subtitle, children }) {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0A110E] px-4 py-8 text-white">
      <div className="w-full max-w-[440px]">
        {/* Brand mark */}
        <Link to="/" className="mb-6 inline-flex items-center gap-2.5 group">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FACC15] text-[#0A110E] shadow-sm transition-transform group-hover:scale-105">
            <UtensilsCrossed className="h-4.5 w-4.5" />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-white">
            Food<span className="text-[#FACC15]">Hub</span>
          </span>
        </Link>

        {/* Heading */}
        <div className="mb-6 space-y-1.5">
          <h1 className="text-3xl font-extrabold tracking-tight text-white">{title}</h1>
          {subtitle && <p className="text-sm text-[#94A39B]">{subtitle}</p>}
        </div>

        {/* Log in / Sign up Segmented Switcher */}
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="mb-6 grid grid-cols-2 rounded-xl border border-[#22332A] bg-[#111B16] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "login"}
            onClick={() => navigate("/login")}
            className={`rounded-lg py-2.5 text-sm font-bold transition-all cursor-pointer ${
              activeTab === "login"
                ? "bg-[#FACC15] text-[#0A110E] shadow-xs"
                : "text-[#94A39B] hover:text-white"
            }`}
          >
            Log in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "signup"}
            onClick={() => navigate("/register")}
            className={`rounded-lg py-2.5 text-sm font-bold transition-all cursor-pointer ${
              activeTab === "signup"
                ? "bg-[#FACC15] text-[#0A110E] shadow-xs"
                : "text-[#94A39B] hover:text-white"
            }`}
          >
            Sign up
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}
