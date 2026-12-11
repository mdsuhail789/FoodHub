import { useCallback, useEffect, useState } from "react";
import { analyticsApi } from "../../../api/analytics.api";
import { getApiErrorMessage } from "../../../api/axios";

async function settleEndpoint(promise) {
  try {
    const data = await promise;
    return { status: "ok", data };
  } catch (err) {
    if (err.response?.status === 501) {
      return { status: "not_implemented", data: null };
    }
    return { status: "error", data: null, message: getApiErrorMessage(err) };
  }
}

export function useOwnerAnalytics(restaurantId, { from, to }) {
  const [state, setState] = useState({
    revenue: { status: "idle", data: null },
    topDishes: { status: "idle", data: null },
    peakHours: { status: "idle", data: null },
    statusBreakdown: { status: "idle", data: null },
    topCustomers: { status: "idle", data: null },
    ratings: { status: "idle", data: null },
  });
  const [loading, setLoading] = useState(false);

  const loadAnalytics = useCallback(async () => {
    if (!restaurantId) return;
    setLoading(true);
    const params = {};
    if (from) params.from = from;
    if (to) params.to = to;

    const [revenue, topDishes, peakHours, statusBreakdown, topCustomers, ratings] =
      await Promise.all([
        settleEndpoint(analyticsApi.getRevenue(restaurantId, params)),
        settleEndpoint(analyticsApi.getTopDishes(restaurantId, { limit: 6 })),
        settleEndpoint(analyticsApi.getPeakHours(restaurantId)),
        settleEndpoint(analyticsApi.getStatusBreakdown(restaurantId)),
        settleEndpoint(analyticsApi.getTopCustomers(restaurantId)),
        settleEndpoint(analyticsApi.getRatings(restaurantId)),
      ]);

    setState({
      revenue,
      topDishes,
      peakHours,
      statusBreakdown,
      topCustomers,
      ratings,
    });
    setLoading(false);
  }, [restaurantId, from, to]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  return { analytics: state, loading, refetch: loadAnalytics };
}
