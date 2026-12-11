import { apiClient } from "./axios";

export const restaurantApi = {
  getAll: (params) => apiClient.get("/restaurants", { params }).then((r) => r.data),
  getMy: () => apiClient.get("/restaurants/my").then((r) => r.data),
  getById: (id) => apiClient.get(`/restaurants/${id}`).then((r) => r.data),
  create: (payload) => apiClient.post("/restaurants", payload).then((r) => r.data),
  update: (id, payload) => apiClient.patch(`/restaurants/${id}`, payload).then((r) => r.data),
  remove: (id) => apiClient.delete(`/restaurants/${id}`).then((r) => r.data),
  search: (params) => apiClient.get("/restaurants/search", { params }).then((r) => r.data),
  nearby: (params) => apiClient.get("/restaurants/nearby", { params }).then((r) => r.data),
};
