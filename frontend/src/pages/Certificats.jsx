import { useAuthStore } from "../store/authStore";
import MyCertificats from "./MyCertificats";
import CertificatsSupervision from "./CertificatsSupervision";

export default function Certificats() {
  const user = useAuthStore((state) => state.user);
  return user?.role === "apprenant" ? <MyCertificats /> : <CertificatsSupervision />;
}
