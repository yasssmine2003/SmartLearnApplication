import { useQuery } from "@tanstack/react-query";
import { recommendationService } from "../services/recommendationService";

export function useRecommendations() {
  return useQuery({
    queryKey: ["recommandations"],
    queryFn: () => recommendationService.list().then((res) => res.data),
  });
}