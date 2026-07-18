import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { conversationService } from "../services/conversationService";
import { isValidUUID } from "../utils/isValidUUID";

export function useConversationsList() {
  return useQuery({
    queryKey: ["conversations"],
    queryFn: () => conversationService.list().then((res) => res.data),
    refetchInterval: 5000, // rafraîchit la liste toutes les 5s (nouveaux messages, non-lus)
  });
}

export function useMessages(conversationId) {
  return useQuery({
    queryKey: ["messages", conversationId],
    queryFn: () => conversationService.getMessages(conversationId).then((res) => res.data),
    enabled: isValidUUID(conversationId),
    refetchInterval: 3000, // fenêtre ouverte : on vérifie plus fréquemment
  });
}

export function useSendMessage(conversationId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (contenu) => conversationService.sendMessage(conversationId, contenu),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["messages", conversationId] });
      qc.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}

export function useStartConversation() {
  return useMutation({
    mutationFn: (formationId) => conversationService.start(formationId),
  });
}