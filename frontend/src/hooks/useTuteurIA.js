import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { tuteurIAService } from "../services/tuteurIAService";
import { isValidUUID } from "../utils/isValidUUID";

export function useTuteurStatus(formationId) {
  return useQuery({
    queryKey: ["tuteur-statut", formationId],
    queryFn: () => tuteurIAService.statut(formationId).then((res) => res.data),
    enabled: isValidUUID(formationId),
  });
}

export function useActiverTuteur(formationId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => tuteurIAService.activer(formationId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tuteur-statut", formationId] }),
  });
}

export function useChatTuteur(formationId) {
  return useMutation({
    mutationFn: (question) => tuteurIAService.chat(formationId, question),
  });
}

export function useResumeCours() {
  return useMutation({
    mutationFn: (coursId) => tuteurIAService.resumeCours(coursId),
  });
}

export function useGenerateQuiz() {
  return useMutation({
    mutationFn: ({ coursId, nbQuestions }) => tuteurIAService.generateQuiz(coursId, nbQuestions),
  });
}

export function useSessions() {
  return useQuery({
    queryKey: ["ia-sessions"],
    queryFn: () => tuteurIAService.listSessions().then((res) => res.data),
  });
}

export function useSessionMessages(sessionId) {
  return useQuery({
    queryKey: ["ia-session-messages", sessionId],
    queryFn: () => tuteurIAService.getSessionMessages(sessionId).then((res) => res.data),
    enabled: isValidUUID(sessionId),
  });
}

export function useCreateSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (formationId) => tuteurIAService.createSession(formationId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ia-sessions"] }),
  });
}

export function useCorrigerQuiz() {
  return useMutation({
    mutationFn: ({ questions, reponses }) =>
      tuteurIAService.corrigerQuiz(questions, reponses),
  });
}

export function useSaveQuizResult() {
  return useMutation({
    mutationFn: ({ sessionId, data }) =>
      tuteurIAService.saveQuizResult(sessionId, data).then((res) => res.data),
  });
}

export function useQuizResults() {
  return useQuery({
    queryKey: ["ia-quiz-results"],
    queryFn: () => tuteurIAService.getQuizResults().then((res) => res.data),
  });
}

export function useSendSessionMessage() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ sessionId, question, contexte }) =>
      tuteurIAService.sendSessionMessage(sessionId, question, contexte)
        .then(res => res.data),

    onSuccess: (data, variables) => {
      const { sessionId, question } = variables;
      const reponse = data?.reponse || "";

      // Mise à jour IMMÉDIATE du cache React Query
      if (reponse) {
        qc.setQueryData(["ia-session-messages", sessionId], (old) => {
          const now = new Date().toISOString();
          const userMsg = { id: `local-${Date.now()}`, role: "user", contenu: question, created_at: now };
          const aiMsg = { id: data?.message_id || `local-ai-${Date.now()}`, role: "assistant", contenu: reponse, created_at: now };
          if (old && Array.isArray(old)) {
            return [...old, userMsg, aiMsg];
          }
          return [userMsg, aiMsg];
        });
      }

      qc.invalidateQueries({ queryKey: ["ia-sessions"] });
    },
  });
}
