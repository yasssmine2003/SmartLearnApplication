import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { formationService } from "../services/formationService";
import { isValidUUID } from "../utils/isValidUUID";

export function useFormations(params = {}) {
  return useQuery({
    queryKey: ["formations", params],
    queryFn: () => formationService.list(params).then((res) => res.data),
  });
}

export function useFormationDetail(id) {
  return useQuery({
    queryKey: ["formation", id],
    queryFn: () => formationService.get(id).then((res) => res.data),
    enabled: isValidUUID(id),
  });
}

function useInvalidate(id) {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: ["formations"] });
    if (id) qc.invalidateQueries({ queryKey: ["formation", id] });
  };
}

export function useCreateFormation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: formationService.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["formations"] }),
  });
}

export function usePublishFormation(id) {
  const invalidate = useInvalidate(id);
  return useMutation({ mutationFn: () => formationService.publish(id), onSuccess: invalidate });
}

export function useArchiveFormation(id) {
  const invalidate = useInvalidate(id);
  return useMutation({ mutationFn: () => formationService.archive(id), onSuccess: invalidate });
}

export function useAddModule(formationId) {
  const invalidate = useInvalidate(formationId);
  return useMutation({
    mutationFn: (payload) => formationService.addModule(formationId, payload),
    onSuccess: invalidate,
  });
}

export function useAddChapitre(formationId) {
  const invalidate = useInvalidate(formationId);
  return useMutation({
    mutationFn: ({ moduleId, payload }) => formationService.addChapitre(moduleId, payload),
    onSuccess: invalidate,
  });
}
export function useAddCours(formationId) {
  const invalidate = useInvalidate(formationId);
  return useMutation({
    mutationFn: ({ chapitreId, payload }) => formationService.addCours(chapitreId, payload),
    onSuccess: invalidate,
  });
}

export function useAddRessource(formationId) {
  const invalidate = useInvalidate(formationId);
  return useMutation({
    mutationFn: ({ coursId, payload }) => formationService.addRessource(coursId, payload),
    onSuccess: invalidate,
  });
}