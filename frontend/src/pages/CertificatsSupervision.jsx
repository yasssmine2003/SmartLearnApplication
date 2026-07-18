import { useCertificatsSupervision } from "../hooks/useCertificat";
import { useAuthStore } from "../store/authStore";

export default function CertificatsSupervision() {
  const user = useAuthStore((state) => state.user);
  const { data: certificats, isLoading } = useCertificatsSupervision();

  const scopeLabel = {
    admin: "de toute la plateforme",
    responsable: "des apprenants de ton agence",
    formateur: "obtenus sur tes formations",
  }[user?.role];

  return (
    <div>
      <h2 className="font-extrabold text-xl text-ink mb-1">🏆 Certificats délivrés</h2>
      <p className="text-ink-soft text-sm mb-6">Suivi des certificats {scopeLabel}</p>

      {isLoading ? (
        <div className="text-center py-16 text-ink-faint">Chargement...</div>
      ) : !certificats?.length ? (
        <div className="text-center py-16 text-ink-faint">
          <div className="text-4xl mb-3">📜</div>
          Aucun certificat délivré pour le moment.
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-ink-soft text-xs uppercase">
              <tr>
                <th className="px-5 py-3">Apprenant</th>
                <th className="px-5 py-3">Formation</th>
                <th className="px-5 py-3">Délivré le</th>
                <th className="px-5 py-3">Code</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {certificats.map((c) => (
                <tr key={c.id}>
                  <td className="px-5 py-3 font-semibold text-sm text-ink">{c.apprenant_nom}</td>
                  <td className="px-5 py-3 text-sm text-ink-soft">{c.formation_titre}</td>
                  <td className="px-5 py-3 text-sm text-ink-soft">
                    {new Date(c.delivre_le).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="px-5 py-3 text-xs font-mono text-ink-faint">
                    {c.code_verification.slice(0, 8)}...
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}