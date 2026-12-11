import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { BarChart3 } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";
import { ChartGridSkeleton } from "../../components/ui/Skeleton";
import { OwnerRestaurantBar } from "./components/OwnerRestaurantBar";
import { PeakHoursChart } from "./components/PeakHoursChart";
import { RatingsSummaryCard } from "./components/RatingsSummaryCard";
import { RestaurantFormModal } from "./components/RestaurantFormModal";
import { RevenueChart } from "./components/RevenueChart";
import { StatusBreakdownChart } from "./components/StatusBreakdownChart";
import { TopCustomersTable } from "./components/TopCustomersTable";
import { TopDishesChart } from "./components/TopDishesChart";
import { useOwnerAnalytics } from "./hooks/useOwnerAnalytics";

export function OwnerDashboardPage() {
  const {
    restaurants,
    selectedId,
    setSelectedId,
    attachRestaurantById,
    registerCreatedRestaurant,
  } = useOutletContext();

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const { analytics, loading } = useOwnerAnalytics(selectedId, { from, to });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Owner Analytics Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time aggregation pipelines for revenue, dishes, peak hours, and customer loyalty.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-[#F97316] focus:outline-none"
            aria-label="From date"
          />
          <span className="text-xs text-slate-400">to</span>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-[#F97316] focus:outline-none"
            aria-label="To date"
          />
        </div>
      </div>

      <OwnerRestaurantBar
        restaurants={restaurants}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onAttachById={attachRestaurantById}
        onOpenCreate={() => setCreateOpen(true)}
      />

      {!selectedId ? (
        <EmptyState
          icon={BarChart3}
          title="No restaurant selected"
          description="Create a new restaurant or paste a seeded restaurant _id above to inspect analytics."
          action={
            <Link to="/owner/restaurants">
              <Button>Go to My Restaurants</Button>
            </Link>
          }
        />
      ) : loading ? (
        <ChartGridSkeleton count={6} />
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <RevenueChart result={analytics.revenue} />
          <TopDishesChart result={analytics.topDishes} />
          <PeakHoursChart result={analytics.peakHours} />
          <StatusBreakdownChart result={analytics.statusBreakdown} />
          <TopCustomersTable result={analytics.topCustomers} />
          <RatingsSummaryCard result={analytics.ratings} />
        </div>
      )}

      <RestaurantFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSaved={(created) => registerCreatedRestaurant(created)}
      />
    </div>
  );
}
