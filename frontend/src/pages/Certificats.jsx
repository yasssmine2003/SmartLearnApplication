import { useAuthStore } from "../store/authStore";
import PageHeader from "../components/PageHeader";
import MyCertificats from "./MyCertificats";
import CertificatsSupervision from "./CertificatsSupervision";

export default function Certificats() {
  const user = useAuthStore((state) => state.user);
  return (
    <div>
<PageHeader
        title="🏆 Certificats"
        subtitle={user?.role === "apprenant" ? "Mes certificats obtenus" : "Certificats des apprenants"}
        backTo="/dashboard"
        backLabel="Tableau de bord"
      />
      {user?.role === "apprenant" ? <MyCertificats /> : <CertificatsSupervision />}
    </div>
  );
}
