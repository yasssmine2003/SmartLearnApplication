import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "../services/dashboardService";

const ENDPOINT_BY_ROLE = {
  admin: dashboardService.admin,
  responsable: dashboardService.responsable,
  formateur: dashboardService.formateur,
  apprenant: dashboardService.apprenant,
};

export function useDashboard(role) {
  return useQuery({
    queryKey: ["dashboard", role],
    queryFn: () => ENDPOINT_BY_ROLE[role]().then((res) => res.data),
    enabled: !!role && !!ENDPOINT_BY_ROLE[role],
  });
}
export function useApprenantsSuivi(formationId) {
  return useQuery({
    queryKey: ["apprenants-suivi", formationId],
    queryFn: () => dashboardService.apprenantsSuivi(formationId).then((res) => res.data),
  });
}