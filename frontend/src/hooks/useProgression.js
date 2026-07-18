import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { progressionService } from "../services/progressionService";
import { isValidUUID } from "../utils/isValidUUID";


export function useProgression(formationId) {
  return useQuery({
    queryKey: ["progression", formationId],
    queryFn: () => progressionService.getProgression(formationId).then((res) => res.data),
    enabled: isValidUUID(formationId),
  });
}

export function useEnroll(formationId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => progressionService.enroll(formationId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["progression", formationId] }),
  });
}

export function useCompleteCours(formationId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (coursId) => progressionService.completeCours(coursId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["progression", formationId] }),
  });
}
export function useMesFormations() {
  return useQuery({
    queryKey: ["mes-formations"],
    queryFn: () => progressionService.mesFormations().then((res) => res.data),
  });
}