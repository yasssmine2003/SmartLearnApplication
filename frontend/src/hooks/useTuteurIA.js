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
      const { sessionId } = variables;

      // Invalider le cache pour forcer un re-fetch côté serveur
      qc.invalidateQueries({ queryKey: ["ia-session-messages", sessionId] });
      qc.invalidateQueries({ queryKey: ["ia-sessions"] });
    },
  });
}
export function useRenameSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ sessionId, titre }) =>
      tuteurIAService.renameSession(sessionId, titre).then((res) => res.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ia-sessions"] });
    },
  });
}

export function useDeleteSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (sessionId) => tuteurIAService.deleteSession(sessionId),
    onSuccess: (_data, sessionId) => {
      qc.invalidateQueries({ queryKey: ["ia-sessions"] });
      qc.removeQueries({ queryKey: ["ia-session-messages", sessionId] });
    },
  });
}
