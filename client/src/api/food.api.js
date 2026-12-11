import { apiClient } from "./axios";

export const foodApi = {
  getFoods: (params) => apiClient.get("/foods", { params }).then((r) => r.data),
};
