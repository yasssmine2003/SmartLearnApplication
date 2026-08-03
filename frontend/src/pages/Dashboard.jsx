import { useAuthStore } from "../store/authStore";
import { useDashboard } from "../hooks/useDashboard";
import DashboardAdmin from "../components/dashboards/DashboardAdmin";
import DashboardResponsable from "../components/dashboards/DashboardResponsable";
import DashboardFormateur from "../components/dashboards/DashboardFormateur";
import DashboardApprenant from "../components/dashboards/DashboardApprenant";

export default function Dashboard() {
  const user = useAuthStore((state) => state.user);

  // Le dashboard admin utilise son propre hook (useAdminDashboardComplet)
  // car l'endpoint admin simple n'existe pas dans le backend et l'endpoint
  // "admin" dans dashboardService est commenté.
  if (user?.role === "admin") {
    return <DashboardAdmin />;
  }

  const { data, isLoading, isError } = useDashboard(user?.role);

  if (isLoading) return <div className="text-center py-16 text-ink-faint">Chargement du tableau de bord...</div>;
  if (isError || !data) return <div className="text-center py-16 text-ink-faint">Impossible de charger le tableau de bord.</div>;

  switch (user?.role) {
    case "responsable":
      return <DashboardResponsable data={data} />;
    case "formateur":
      return <DashboardFormateur data={data} />;
    case "apprenant":
      return <DashboardApprenant data={data} user={user} />;
    default:
      return <div className="text-center py-16 text-ink-faint">Rôle non reconnu.</div>;
  }
}
