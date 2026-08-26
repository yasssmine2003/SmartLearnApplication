import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "../services/dashboardService";

const ENDPOINT_BY_ROLE = {
  admin: dashboardService.admin,
  responsable: dashboardService.responsable,
  formateur: dashboardService.formateur,
  apprenant: dashboardService.apprenant,
  adminComplet: dashboardService.adminComplet,
};

export function useDashboard(role) {
  return useQuery({
    queryKey: ["dashboard", role],
    queryFn: () => ENDPOINT_BY_ROLE[role]().then((res) => res.data),
    enabled: !!role && !!ENDPOINT_BY_ROLE[role],
  });
}
export function useApprenantsSuivi(formationId, enabled = true) {
  return useQuery({
    queryKey: ["apprenants-suivi", formationId],
    queryFn: () => dashboardService.apprenantsSuivi(formationId).then((res) => res.data),
    enabled,
  });
}
export function useApprenantDetail(apprenantId) {
  return useQuery({
    queryKey: ["apprenant-detail", apprenantId],
    queryFn: () => dashboardService.apprenantDetail(apprenantId).then((res) => res.data),
    enabled: !!apprenantId,
  });
}
export function useAdminDashboardComplet() {
  return useQuery({
    queryKey: ["dashboard-admin-complet"],
    queryFn: () => dashboardService.adminComplet().then((res) => res.data),
  });
}
