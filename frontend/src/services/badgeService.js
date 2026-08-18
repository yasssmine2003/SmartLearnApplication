import api from "./api";

export const badgeService = {
  mesBadges: () => api.get("/api/v1/badges/mes-badges"),
  mesBadgesCount: () => api.get("/api/v1/badges/mes-badges/count"),
  badgesApprenant: (apprenantId) => api.get(`/api/v1/badges/apprenants/${apprenantId}`),
};
