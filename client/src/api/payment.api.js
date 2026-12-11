import { apiClient } from "./axios";

export const paymentApi = {
  getConfig: () => apiClient.get("/payments/config").then((r) => r.data),
  createOrder: (orderId) =>
    apiClient.post("/payments/create-order", { orderId }).then((r) => r.data),
  verify: (payload) =>
    apiClient.post("/payments/verify", payload).then((r) => r.data),
  getByOrder: (orderId) =>
    apiClient.get(`/payments/order/${orderId}`).then((r) => r.data),
};
