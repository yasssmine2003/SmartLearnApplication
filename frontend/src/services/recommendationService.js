import api from "./api";

export const recommendationService = {
  list: () => api.get("/api/v1/recommandations/"),
};