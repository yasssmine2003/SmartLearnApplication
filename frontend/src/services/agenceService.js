import api from "./api";

export const agenceService = {
  list: (params) => api.get("/api/v1/agences/", { params }),
  get: (id) => api.get(`/api/v1/agences/${id}`),
  getStats: (id) => api.get(`/api/v1/agences/${id}/stats`),
  create: (payload) => api.post("/api/v1/agences/", payload),
  update: (id, payload) => api.patch(`/api/v1/agences/${id}`, payload),
  remove: (id) => api.delete(`/api/v1/agences/${id}`),
  assignUser: (agenceId, userId) => api.post(`/api/v1/agences/${agenceId}/users/${userId}`),
};