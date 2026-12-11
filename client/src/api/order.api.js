import { apiClient } from "./axios";

export const orderApi = {
  create: (payload) => apiClient.post("/orders", payload).then((r) => r.data),
  getMyOrders: (params) => apiClient.get("/orders/my", { params }).then((r) => r.data),
  getRestaurantOrders: (restaurantId, params) =>
    apiClient.get(`/restaurants/${restaurantId}/orders`, { params }).then((r) => r.data),
  updateStatus: (orderId, status) =>
    apiClient.patch(`/orders/${orderId}/status`, { status }).then((r) => r.data),
};
