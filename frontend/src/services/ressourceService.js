import api from "./api";

export const ressourceService = {
  uploadFile: (coursId, formData, onProgress) =>
    api.post(`/api/v1/cours/${coursId}/ressources/upload`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (e) => onProgress?.(Math.round((e.loaded * 100) / e.total)),
    }),
  createLien: (coursId, payload) => api.post(`/api/v1/cours/${coursId}/ressources/lien`, payload),
  replaceFile: (ressourceId, formData, onProgress) =>
    api.put(`/api/v1/ressources/${ressourceId}/replace`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (e) => onProgress?.(Math.round((e.loaded * 100) / e.total)),
    }),
  remove: (ressourceId) => api.delete(`/api/v1/ressources/${ressourceId}`),
  downloadUrl: (ressourceId, token) =>
    `${api.defaults.baseURL}/api/v1/ressources/${ressourceId}/download?token=${token}`,
};