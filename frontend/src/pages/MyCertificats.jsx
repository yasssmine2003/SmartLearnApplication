import { useMyCertificats } from "../hooks/useCertificat";

export default function MyCertificats() {
  const { data: certificats, isLoading, isError, error } = useMyCertificats();

  return (
    <div>
      <h2 className="font-extrabold text-xl text-ink mb-1">🏆 Mes certificats</h2>
      <p className="text-ink-soft text-sm mb-6">L'historique de tes formations complétées</p>

      {isLoading ? (
        <div className="text-center py-16 text-ink-faint">Chargement...</div>
      ) : isError ? (
        <div className="text-center py-16 text-red">
          <div className="text-4xl mb-3">⚠️</div>
          Impossible de charger tes certificats.
          <div className="text-xs text-ink-faint mt-2 font-mono">
            {error?.response?.status} — {error?.response?.data?.detail || error?.message}
          </div>
        </div>
      ) : !certificats?.length ? (
        <div className="text-center py-16 text-ink-faint">
          <div className="text-4xl mb-3">📜</div>
          Aucun certificat pour le moment. Termine une formation pour en obtenir un !
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {certificats.map((c) => (
            <div
              key={c.id}
              className="bg-gradient-to-br from-amber/10 to-orange/10 border border-amber/20 rounded-2xl p-5"
            >
              <div className="text-3xl mb-2">🏆</div>
              <div className="font-extrabold text-ink text-sm">{c.formation_titre}</div>
              <div className="text-xs text-ink-soft mt-1">
                Délivré le {new Date(c.delivre_le).toLocaleDateString("fr-FR")}
              </div>
              <div className="text-[10px] text-ink-faint mt-2 font-mono">
                Code : {c.code_verification.slice(0, 8)}...
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}