import api from "./api";

export const conversationService = {
  start: (formationId) => api.post(`/api/v1/conversations/formations/${formationId}/start`),
  list: () => api.get("/api/v1/conversations/"),
  getMessages: (conversationId) => api.get(`/api/v1/conversations/${conversationId}/messages`),
  sendMessage: (conversationId, contenu) =>
    api.post(`/api/v1/conversations/${conversationId}/messages`, { contenu }),
};