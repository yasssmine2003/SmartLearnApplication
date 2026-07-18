import api from "./api";

export const userService = {
  list: (params) => api.get("/api/v1/users/", { params }),
  get: (id) => api.get(`/api/v1/users/${id}`),
  create: (payload) => api.post("/api/v1/users/", payload),
  update: (id, payload) => api.patch(`/api/v1/users/${id}`, payload),
  remove: (id) => api.delete(`/api/v1/users/${id}`),
};