import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { evaluationService } from "../services/evaluationService";
import { isValidUUID } from "../utils/isValidUUID";

export function useEvaluationsFormation(formationId) {
  return useQuery({
    queryKey: ["evaluations", formationId],
    queryFn: () => evaluationService.listForFormation(formationId).then((res) => res.data),
    enabled: isValidUUID(formationId),
  });
}

export function useEvaluation(id) {
  return useQuery({
    queryKey: ["evaluation", id],
    queryFn: () => evaluationService.get(id).then((res) => res.data),
    enabled: isValidUUID(id),
  });
}

export function useCreateEvaluation(formationId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => evaluationService.create(formationId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["evaluations", formationId] }),
  });
}

export function useAddEvaluationQuestion(evaluationId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => evaluationService.addQuestion(evaluationId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["evaluation", evaluationId] }),
  });
}

export function useSubmitEvaluation(id, formationId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reponses) => evaluationService.submit(id, reponses),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["evaluations", formationId] }),
  });
}