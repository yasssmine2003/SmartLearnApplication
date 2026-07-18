import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { agenceService } from "../services/agenceService";

export function useAgences(params = {}) {
  return useQuery({
    queryKey: ["agences", params],
    queryFn: () => agenceService.list(params).then((res) => res.data),
  });
}

export function useAgenceStats(id) {
  return useQuery({
    queryKey: ["agence-stats", id],
    queryFn: () => agenceService.getStats(id).then((res) => res.data),
    enabled: !!id,
  });
}

export function useCreateAgence() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: agenceService.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["agences"] }),
  });
}

export function useUpdateAgence() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => agenceService.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["agences"] }),
  });
}

export function useDeleteAgence() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: agenceService.remove,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["agences"] }),
  });
}