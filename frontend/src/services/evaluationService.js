import api from "./api";

export const evaluationService = {
  create: (formationId, payload) => api.post(`/api/v1/formations/${formationId}/evaluations`, payload),
  addQuestion: (evaluationId, payload) => api.post(`/api/v1/evaluations/${evaluationId}/questions`, payload),
  listForFormation: (formationId) => api.get(`/api/v1/formations/${formationId}/evaluations`),
  get: (id) => api.get(`/api/v1/evaluations/${id}`),
  submit: (id, reponses) => api.post(`/api/v1/evaluations/${id}/submit`, { reponses }),
};