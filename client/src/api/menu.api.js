import { apiClient } from "./axios";

export const menuApi = {
  getByRestaurant: (restaurantId, params) =>
    apiClient.get(`/restaurants/${restaurantId}/menu`, { params }).then((r) => r.data),
  create: (restaurantId, payload) =>
    apiClient.post(`/restaurants/${restaurantId}/menu`, payload).then((r) => r.data),
  update: (restaurantId, itemId, payload) =>
    apiClient.patch(`/restaurants/${restaurantId}/menu/${itemId}`, payload).then((r) => r.data),
  remove: (restaurantId, itemId) =>
    apiClient.delete(`/restaurants/${restaurantId}/menu/${itemId}`).then((r) => r.data),
};
