import { NavLink } from "react-router-dom";
import { BarChart3, ClipboardList, Store, TrendingUp, Utensils } from "lucide-react";

const LINKS = [
  { to: "/owner", label: "Analytics Dashboard", icon: BarChart3, end: true },
  { to: "/owner/restaurants", label: "My Restaurants", icon: Store },
  { to: "/owner/menu", label: "Menu Manager", icon: Utensils },
  { to: "/owner/orders", label: "Live Orders", icon: ClipboardList },
  { to: "/platform-analytics", label: "Platform Insights", icon: TrendingUp },
];

export function OwnerSidebar() {
  return (
    <aside className="w-full shrink-0 lg:w-64">
      <div className="rounded-2xl border border-orange-100 bg-white p-3 shadow-sm">
        <p className="px-3 pb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
          Owner Studio
        </p>
        <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
          {LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-orange-50 text-[#F97316] font-semibold"
                      : "text-slate-600 hover:bg-orange-50/60 hover:text-slate-900"
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
