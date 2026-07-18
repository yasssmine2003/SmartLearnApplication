import api from "./api";

export const notificationService = {
  list: () => api.get("/api/v1/notifications/"),
  countUnread: () => api.get("/api/v1/notifications/non-lues/count"),
  markRead: (id) => api.patch(`/api/v1/notifications/${id}/read`),
  markAllRead: () => api.patch("/api/v1/notifications/read-all"),
};