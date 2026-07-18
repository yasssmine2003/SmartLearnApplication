import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { activiteService } from "../services/activiteService";

export function useActivite(id) {
  return useQuery({
    queryKey: ["activite", id],
    queryFn: () => activiteService.get(id).then((res) => res.data),
    enabled: !!id,
  });
}

export function useSoumissions(activiteId) {
  return useQuery({
    queryKey: ["soumissions", activiteId],
    queryFn: () => activiteService.listSoumissions(activiteId).then((res) => res.data),
    enabled: !!activiteId,
  });
}

export function useCreateActivite(coursId) {
  return useMutation({ mutationFn: (payload) => activiteService.create(coursId, payload) });
}

export function useAddQuestion(activiteId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => activiteService.addQuestion(activiteId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["activite", activiteId] }),
  });
}

export function useSubmitActivite(activiteId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => activiteService.submit(activiteId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["soumissions", activiteId] }),
  });
}

export function useCorrectSoumission(activiteId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ soumissionId, payload }) => activiteService.correct(soumissionId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["soumissions", activiteId] }),
  });
}