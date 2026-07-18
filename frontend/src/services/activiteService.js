import api from "./api";

export const activiteService = {
  create: (coursId, payload) => api.post(`/api/v1/cours/${coursId}/activites`, payload),
  addQuestion: (activiteId, payload) => api.post(`/api/v1/activites/${activiteId}/questions`, payload),
  get: (id) => api.get(`/api/v1/activites/${id}`),
  submit: (id, payload) => api.post(`/api/v1/activites/${id}/submit`, payload),
  correct: (soumissionId, payload) => api.patch(`/api/v1/soumissions/${soumissionId}/correct`, payload),
  listSoumissions: (activiteId) => api.get(`/api/v1/activites/${activiteId}/soumissions`),
};