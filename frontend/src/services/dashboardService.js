import api from "./api";

export const dashboardService = {
  /**admin: () => api.get("/api/v1/dashboard/admin"),*/
  responsable: () => api.get("/api/v1/dashboard/responsable"),
  formateur: () => api.get("/api/v1/dashboard/formateur"),
  apprenant: () => api.get("/api/v1/dashboard/apprenant"),
  apprenantsSuivi: (formationId) =>
    api.get("/api/v1/dashboard/formateur/apprenants", { params: formationId ? { formation_id: formationId } : {} }),
  apprenantDetail: (apprenantId) =>
    api.get(`/api/v1/dashboard/formateur/apprenants/${apprenantId}/detail`),
  apprenantConnexions: (apprenantId) =>
    api.get(`/api/v1/dashboard/formateur/apprenants/${apprenantId}/connexions`),
  adminComplet: () => api.get("/api/v1/dashboard/admin/complet"),
};
