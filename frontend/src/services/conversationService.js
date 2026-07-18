import api from "./api";

export const conversationService = {
  start: (formationId) => api.post(`/api/v1/conversations/formations/${formationId}/start`),
  list: () => api.get("/api/v1/conversations/"),
  getMessages: (conversationId) => api.get(`/api/v1/conversations/${conversationId}/messages`),
  sendMessage: (conversationId, contenu) =>
    api.post(`/api/v1/conversations/${conversationId}/messages`, { contenu }),
  startAsFormateur: (formationId, apprenantId) =>
    api.post(`/api/v1/conversations/formations/${formationId}/apprenants/${apprenantId}/start`),
  uploadFile: (conversationId, formData, onProgress) =>
    api.post(`/api/v1/conversations/${conversationId}/messages/upload`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (e) => onProgress?.(Math.round((e.loaded * 100) / e.total)),
    }),
  sendZoom: (conversationId, url) => {
    const formData = new FormData();
    formData.append("url", url);
    return api.post(`/api/v1/conversations/${conversationId}/messages/zoom`, formData);
  },
  downloadUrl: (messageId, token) =>
    `${api.defaults.baseURL}/api/v1/conversations/messages/${messageId}/download?token=${token}`,
};