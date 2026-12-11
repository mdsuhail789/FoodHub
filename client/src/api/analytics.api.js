import { apiClient } from "./axios";

// Falls back to /restaurants/:id/revenue when /analytics/restaurants/:id/revenue returns 501
async function getRestaurantRevenue(restaurantId, params) {
  try {
    const res = await apiClient.get(`/analytics/restaurants/${restaurantId}/revenue`, { params });
    return res.data;
  } catch (err) {
    if (err.response?.status !== 501) throw err;
    const fallback = await apiClient.get(`/restaurants/${restaurantId}/revenue`, { params });
    const data = fallback.data;
    return {
      restaurantId,
      from: data.from?.slice(0, 10),
      to: data.to?.slice(0, 10),
      totalRevenue: data.revenue ?? 0,
      totalOrders: null,
      days: data.days || [],
    };
  }
}

// Falls back to /restaurants/:id/top-customers when /analytics/restaurants/:id/top-customers returns 501
async function getTopCustomers(restaurantId) {
  try {
    const res = await apiClient.get(`/analytics/restaurants/${restaurantId}/top-customers`);
    return res.data;
  } catch (err) {
    if (err.response?.status !== 501) throw err;
    const fallback = await apiClient.get(`/restaurants/${restaurantId}/top-customers`);
    const customers = (fallback.data?.topCustomers || []).map((c) => ({
      customerId: c._id,
      name: c.user?.name || "Customer",
      email: c.user?.email || "-",
      orders: c.totalOrder ?? 0,
      totalSpent: c.totalRevenue ?? 0,
    }));
    return { customers };
  }
}

export const analyticsApi = {
  getRevenue: getRestaurantRevenue,
  getTopDishes: (restaurantId, params) =>
    apiClient.get(`/analytics/restaurants/${restaurantId}/top-dishes`, { params }).then((r) => r.data),
  getPeakHours: (restaurantId) =>
    apiClient.get(`/analytics/restaurants/${restaurantId}/peak-hours`).then((r) => r.data),
  getStatusBreakdown: (restaurantId) =>
    apiClient.get(`/analytics/restaurants/${restaurantId}/status-breakdown`).then((r) => r.data),
  getTopCustomers,
  getRatings: (restaurantId) =>
    apiClient.get(`/analytics/restaurants/${restaurantId}/ratings`).then((r) => r.data),
  getCityRevenue: () => apiClient.get("/analytics/platform/city-revenue").then((r) => r.data),
  getMonthlyTrend: () => apiClient.get("/analytics/platform/monthly-trend").then((r) => r.data),
};
