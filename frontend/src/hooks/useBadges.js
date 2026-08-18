import { useQuery } from "@tanstack/react-query";
import { badgeService } from "../services/badgeService";

export function useMesBadges() {
  return useQuery({
    queryKey: ["mes-badges"],
    queryFn: () => badgeService.mesBadges().then((res) => res.data),
  });
}

export function useMesBadgesCount() {
  return useQuery({
    queryKey: ["mes-badges-count"],
    queryFn: () => badgeService.mesBadgesCount().then((res) => res.data),
  });
}

export function useBadgesApprenant(apprenantId) {
  return useQuery({
    queryKey: ["badges-apprenant", apprenantId],
    queryFn: () => badgeService.badgesApprenant(apprenantId).then((res) => res.data),
    enabled: !!apprenantId,
  });
}
