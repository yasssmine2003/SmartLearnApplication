import api from "./api";

export const certificatService = {
  checkEligibilite: (formationId) => api.get(`/api/v1/formations/${formationId}/eligibilite-certificat`),
  download: (formationId) =>
    api.post(`/api/v1/formations/${formationId}/certificat`, null, { responseType: "blob" }),
  listMine: () => api.get("/api/v1/certificats/mes-certificats"),
  listSupervision: () => api.get("/api/v1/certificats"),
};