import { ShieldCheck, Sparkles, Truck } from "lucide-react";

export function AuthLayout({ children, headline, subheadline }) {
  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 items-stretch gap-8 py-4 lg:grid-cols-12 lg:py-8">
      <div className="hidden flex-col justify-between rounded-2xl bg-slate-900 p-8 text-white shadow-sm lg:col-span-5 lg:flex">
        <div>
          <span className="inline-block rounded-full bg-[#F97316]/20 px-3.5 py-1 text-xs font-semibold text-orange-300">
            Fresh. Fast. Delivered hot.
          </span>
          <h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight">
            {headline || "Great meals from kitchens you trust."}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            {subheadline ||
              "Order from verified local restaurants, pay securely with UPI or cards, and track every order live."}
          </p>
        </div>

        <div className="my-6 overflow-hidden rounded-2xl border border-white/10">
          <img
            src="/images/hero-feast.jpg"
            alt="FoodHub dishes"
            className="h-44 w-full object-cover"
          />
        </div>

        <ul className="space-y-3 text-xs text-slate-300">
          <li className="flex items-center gap-2.5">
            <Truck className="h-4 w-4 shrink-0 text-[#F97316]" />
            <span>Live kitchen order status updates from prep to door</span>
          </li>
          <li className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#F97316]" />
            <span>Encrypted JWT sessions and Razorpay-verified payments</span>
          </li>
          <li className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 shrink-0 text-[#F97316]" />
            <span>Owner analytics studio for menus, peak hours, and revenue</span>
          </li>
        </ul>
      </div>

      <div className="flex flex-col justify-center lg:col-span-7">
        <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm transition-shadow duration-200 hover:shadow-lg sm:p-8">
          {children}
        </div>
      </div>
    </div>
  );
}
