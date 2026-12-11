import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ChefHat, LogOut, Menu, ShoppingBag, Store, TrendingUp, User, UtensilsCrossed, X } from "lucide-react";
import { useAuth } from "../../features/auth/useAuth";
import { useCart } from "../../features/cart/useCart";
import { Button } from "../ui/Button";

export function Navbar() {
  const { user, logout } = useAuth();
  const { totalItems, setIsDrawerOpen } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    setMobileOpen(false);
    await logout();
    navigate("/");
  }

  const navLinkClass = ({ isActive }) =>
    `rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
      isActive
        ? "bg-orange-50 text-[#F97316] font-semibold"
        : "text-slate-600 hover:bg-orange-50/70 hover:text-slate-900"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-orange-100 bg-[#FFFBF5]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-xl p-2 text-slate-600 hover:bg-orange-50 hover:text-[#F97316] md:hidden cursor-pointer"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link to="/" className="flex items-center gap-2" onClick={() => setMobileOpen(false)}>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F97316] text-white shadow-sm">
              <UtensilsCrossed className="h-5 w-5" />
            </span>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              Food<span className="text-[#F97316]">Hub</span>
            </span>
          </Link>
        </div>

        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/foods" className={navLinkClass}>
            Menu
          </NavLink>
          <NavLink to="/" end className={navLinkClass}>
            Kitchens
          </NavLink>

          {user?.role === "customer" && (
            <NavLink to="/orders" className={navLinkClass}>
              My Orders
            </NavLink>
          )}

          {user?.role === "owner" && (
            <NavLink to="/owner" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                <Store className="h-4 w-4" />
                Owner Studio
              </span>
            </NavLink>
          )}

          {user && (
            <NavLink to="/platform-analytics" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                <TrendingUp className="h-4 w-4" />
                Insights
              </span>
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/change-password"
                title="Account Security"
                className="hidden items-center gap-2 rounded-xl border border-orange-100 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition-colors hover:border-orange-300 sm:flex"
              >
                {user.role === "owner" ? (
                  <ChefHat className="h-3.5 w-3.5 text-[#F97316]" />
                ) : (
                  <User className="h-3.5 w-3.5 text-[#F97316]" />
                )}
                <span className="font-semibold text-slate-900">{user.name}</span>
                <span className="rounded-md bg-orange-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#F97316]">
                  {user.role}
                </span>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout} title="Log out">
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          ) : (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Log in
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="secondary" size="sm">
                  Sign up
                </Button>
              </Link>
            </div>
          )}

          {(!user || user.role === "customer") && (
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-slate-800 cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4 text-[#F97316]" />
              <span className="hidden sm:inline">Cart</span>
              {totalItems > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F97316] px-1.5 text-[11px] font-bold text-white">
                  {totalItems}
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-orange-100 bg-white px-4 py-3 shadow-md md:hidden">
          <nav className="flex flex-col gap-1">
            <NavLink to="/foods" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Menu
            </NavLink>
            <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Kitchens
            </NavLink>
            {user?.role === "customer" && (
              <NavLink to="/orders" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                My Orders
              </NavLink>
            )}
            {user?.role === "owner" && (
              <NavLink to="/owner" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                Owner Studio
              </NavLink>
            )}
            {user && (
              <>
                <NavLink
                  to="/platform-analytics"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  Insights
                </NavLink>
                <NavLink
                  to="/change-password"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  Account Security ({user.name})
                </NavLink>
              </>
            )}
            {!user && (
              <div className="mt-2 flex gap-2 border-t border-slate-100 pt-2">
                <Link to="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                  <Button variant="secondary" size="sm" className="w-full">
                    Log in
                  </Button>
                </Link>
                <Link to="/register" className="flex-1" onClick={() => setMobileOpen(false)}>
                  <Button size="sm" className="w-full">
                    Sign up
                  </Button>
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
