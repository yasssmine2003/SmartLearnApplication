import api from "./api";

export const tuteurIAService = {
  activer: (formationId) => api.post(`/api/v1/tuteur-ia/formations/${formationId}/activer`),
  statut: (formationId) => api.get(`/api/v1/tuteur-ia/formations/${formationId}/statut`),
  resumeCours: (coursId) => api.get(`/api/v1/tuteur-ia/cours/${coursId}/resume`),
  chat: (formationId, question) => api.post(`/api/v1/tuteur-ia/formations/${formationId}/chat`, { question }),
  generateQuiz: (coursId, nbQuestions) =>
    api.post(`/api/v1/tuteur-ia/cours/${coursId}/generer-quiz`, { nb_questions: nbQuestions }),
  extrairePDF: (formData) => api.post("/api/v1/tuteur-ia/extraire-pdf", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  }),
  chatLibre: (question, contexte) => api.post("/api/v1/tuteur-ia/chat-libre", { question, contexte }),
  resumerTexte: (texte) => api.post("/api/v1/tuteur-ia/resumer-texte", { texte }),
  genererQuizTexte: (texte, nbQuestions) => api.post("/api/v1/tuteur-ia/generer-quiz-texte", { texte, nb_questions: nbQuestions }),
  createSession: (formationId) => api.post("/api/v1/tuteur-ia/sessions", { formation_id: formationId || null }),
  listSessions: () => api.get("/api/v1/tuteur-ia/sessions"),
  getSessionMessages: (sessionId) => api.get(`/api/v1/tuteur-ia/sessions/${sessionId}/messages`),
  sendSessionMessage: (sessionId, question, contexte) =>
    api.post(`/api/v1/tuteur-ia/sessions/${sessionId}/message`, { question, contexte }),
  corrigerQuiz: (questions, reponses) =>
    api.post("/api/v1/tuteur-ia/corriger-quiz", { questions, reponses }),
  saveQuizResult: (sessionId, data) =>
    api.post(`/api/v1/tuteur-ia/sessions/${sessionId}/save-quiz-result`, data),
  getQuizResults: () =>
    api.get("/api/v1/tuteur-ia/quiz-results"),
  renameSession: (sessionId, titre) =>
    api.patch(`/api/v1/tuteur-ia/sessions/${sessionId}`, { titre }),
  deleteSession: (sessionId) =>
    api.delete(`/api/v1/tuteur-ia/sessions/${sessionId}`),
};
