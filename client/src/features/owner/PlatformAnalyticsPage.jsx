import { useEffect, useState } from "react";
import { analyticsApi } from "../../api/analytics.api";
import { getApiErrorMessage } from "../../api/axios";
import { BarChartCard } from "../../components/charts/BarChartCard";
import { LineChartCard } from "../../components/charts/LineChartCard";
import { ChartGridSkeleton } from "../../components/ui/Skeleton";
import { formatCurrency } from "../../utils/formatCurrency";
import { AnalyticsStateCard } from "./components/AnalyticsStateCard";

async function settle(promise) {
  try {
    return { status: "ok", data: await promise };
  } catch (err) {
    if (err.response?.status === 501) return { status: "not_implemented", data: null };
    return { status: "error", data: null, message: getApiErrorMessage(err) };
  }
}

export function PlatformAnalyticsPage() {
  const [cityRevenue, setCityRevenue] = useState({ status: "idle", data: null });
  const [monthlyTrend, setMonthlyTrend] = useState({ status: "idle", data: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const [cities, trend] = await Promise.all([
        settle(analyticsApi.getCityRevenue()),
        settle(analyticsApi.getMonthlyTrend()),
      ]);
      if (active) {
        setCityRevenue(cities);
        setMonthlyTrend(trend);
        setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Platform Insights</h1>
        <p className="mt-1 text-sm text-slate-500">
          Cross-city revenue and 12-month platform growth across FoodHub.
        </p>
      </div>

      {loading ? (
        <ChartGridSkeleton count={2} />
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <AnalyticsStateCard
            title="Revenue by City"
            endpoint="GET /api/analytics/platform/city-revenue"
            result={cityRevenue}
          >
            {(data) => (
              <BarChartCard
                title="Revenue per City"
                subtitle="Delivered orders across all FoodHub cities"
                data={data.cities || []}
                xKey="city"
                yKey="revenue"
                formatter={(value) => [formatCurrency(value), "Revenue"]}
              />
            )}
          </AnalyticsStateCard>

          <AnalyticsStateCard
            title="12-Month Revenue Trend"
            endpoint="GET /api/analytics/platform/monthly-trend"
            result={monthlyTrend}
          >
            {(data) => (
              <LineChartCard
                title="Monthly Platform Revenue"
                subtitle="Last 12 months (oldest first)"
                data={data.months || []}
                xKey="month"
                yKey="revenue"
                color="#3b82f6"
                formatter={(value) => [formatCurrency(value), "Revenue"]}
              />
            )}
          </AnalyticsStateCard>
        </div>
      )}
    </div>
  );
}
