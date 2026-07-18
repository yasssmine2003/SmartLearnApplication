import api from "./api";

export const progressionService = {
  enroll: (formationId) => api.post(`/api/v1/formations/${formationId}/enroll`),
  getProgression: (formationId) => api.get(`/api/v1/formations/${formationId}/progression`),
  completeCours: (coursId) => api.post(`/api/v1/cours/${coursId}/complete`),
  mesFormations: () => api.get("/api/v1/mes-formations"),
};