import { apiClient } from "./axios";

export const authApi = {
  register: (payload) => apiClient.post("/auth/register", payload).then((r) => r.data),
  login: (payload) => apiClient.post("/auth/login", payload).then((r) => r.data),
  sendOtp: (payload) => apiClient.post("/auth/otp/send", payload).then((r) => r.data),
  verifyOtp: (payload) => apiClient.post("/auth/otp/verify", payload).then((r) => r.data),
  refresh: () => apiClient.post("/auth/refresh").then((r) => r.data),
  logout: () => apiClient.post("/auth/logout").then((r) => r.data),
  getMe: () => apiClient.get("/auth/me").then((r) => r.data),
  forgotPassword: (email) =>
    apiClient.post("/auth/forgot-password", { email }).then((r) => r.data),
  resetPassword: (payload) =>
    apiClient.post("/auth/reset-password", payload).then((r) => r.data),
  changePassword: (payload) =>
    apiClient.post("/auth/change-password", payload).then((r) => r.data),
};
