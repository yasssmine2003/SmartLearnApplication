import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ressourceService } from "../services/ressourceService";

export function useUploadRessource(formationId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ coursId, formData, onProgress }) => ressourceService.uploadFile(coursId, formData, onProgress),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["formation", formationId] }),
  });
}

export function useCreateLienRessource(formationId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ coursId, payload }) => ressourceService.createLien(coursId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["formation", formationId] }),
  });
}

export function useReplaceRessource(formationId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ ressourceId, formData, onProgress }) => ressourceService.replaceFile(ressourceId, formData, onProgress),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["formation", formationId] }),
  });
}

export function useDeleteRessource(formationId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ressourceId) => ressourceService.remove(ressourceId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["formation", formationId] }),
  });
}