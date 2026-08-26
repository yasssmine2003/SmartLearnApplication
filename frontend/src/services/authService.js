import api from "./api";

export const authService = {
  register: (payload) => api.post("/api/v1/auth/register", payload),
  login: (payload) => api.post("/api/v1/auth/login", payload),
  getMe: () => api.get("/api/v1/auth/me"),
  heartbeat: () => api.post("/api/v1/auth/heartbeat"),
  logout: () => api.post("/api/v1/auth/logout"),
};
