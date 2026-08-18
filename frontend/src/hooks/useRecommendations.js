import { useQuery } from "@tanstack/react-query";
import { recommendationService } from "../services/recommendationService";

export function useRecommendations(options = {}) {
  return useQuery({
    queryKey: ["recommandations"],
    queryFn: () => recommendationService.list().then((res) => res.data),
    ...options,
  });
}