import { apiClient } from "./axios";

export const reviewApi = {
  create: (payload) => apiClient.post("/reviews", payload).then((r) => r.data),
  getByRestaurant: (restaurantId, params) =>
    apiClient.get(`/restaurants/${restaurantId}/reviews`, { params }).then((r) => r.data),
};
