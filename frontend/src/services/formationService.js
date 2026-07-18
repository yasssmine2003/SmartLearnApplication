import api from "./api";

export const formationService = {
  list: (params) => api.get("/api/v1/formations", { params }),
  get: (id) => api.get(`/api/v1/formations/${id}`),
  create: (payload) => api.post("/api/v1/formations", payload),
  update: (id, payload) => api.patch(`/api/v1/formations/${id}`, payload),
  remove: (id) => api.delete(`/api/v1/formations/${id}`),
  publish: (id) => api.post(`/api/v1/formations/${id}/publish`),
  archive: (id) => api.post(`/api/v1/formations/${id}/archive`),
  addModule: (formationId, payload) => api.post(`/api/v1/formations/${formationId}/modules`, payload),
  addCours: (moduleId, payload) => api.post(`/api/v1/modules/${moduleId}/cours`, payload),
  addRessource: (coursId, payload) => api.post(`/api/v1/cours/${coursId}/ressources`, payload),
};