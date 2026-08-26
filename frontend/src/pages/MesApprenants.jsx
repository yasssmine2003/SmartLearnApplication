import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApprenantsSuivi } from "../hooks/useDashboard";
import { useStartConversationAsFormateur } from "../hooks/useConversations";
import PageHeader from "../components/PageHeader";

export default function MesApprenants() {
  const [search, setSearch] = useState("");
  const { data: apprenants, isLoading } = useApprenantsSuivi();
  const startAsFormateur = useStartConversationAsFormateur();
  const navigate = useNavigate();
  const since = (date) => { if (!date) return "jamais connecté"; const m = Math.max(1, Math.floor((Date.now() - new Date(date).getTime()) / 60000)); return `depuis ${m} minute${m > 1 ? "s" : ""}`; };

  const filtered = (apprenants || []).filter(
    (a) =>
      a.full_name.toLowerCase().includes(search.toLowerCase()) ||
      a.formations.some((f) => f.formation_titre.toLowerCase().includes(search.toLowerCase()))
  );

  const handleContact = async (formationId, apprenantId) => {
    const res = await startAsFormateur.mutateAsync({ formationId, apprenantId });
    navigate(`/messagerie?conversation=${res.data.id}`);
  };

  return (
    <div>
<PageHeader
        title="🎓 Mes apprenants"
        subtitle="Suivi de la progression, que l'apprenant soit connecté ou non"
        backTo="/dashboard"
        backLabel="Tableau de bord"
      />

      <div className="bg-white rounded-2xl p-4 border border-slate-100 mb-5">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher un apprenant ou une formation..."
          className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-2.5 text-sm outline-none"
        />
      </div>

      {isLoading ? (
        <div className="text-center py-16 text-ink-faint">Chargement...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-ink-faint">
          Aucun apprenant inscrit à tes formations pour le moment.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((a) => (
            <div key={a.user_id} className="bg-white rounded-2xl border border-slate-100 p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-sky/10 flex items-center justify-center text-lg">🦊</div>
                <div>
                  <div className="font-bold text-ink">{a.full_name}</div>
                  <div className="text-xs text-ink-faint">{a.email}</div>
                </div>
                <span className="ml-auto bg-slate-100 text-ink-soft rounded-full px-3 py-1 text-xs font-bold">
                  {a.formations.length} formation{a.formations.length > 1 ? "s" : ""}
                </span>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${a.is_online ? "bg-green/10 text-green-dark" : "bg-slate-100 text-ink-faint"}`}>
                  <span className={`inline-block w-2 h-2 rounded-full mr-1 ${a.is_online ? "bg-green" : "bg-slate-400"}`} />
                  {a.is_online ? "En ligne" : `Déconnecté (${since(a.last_seen_at)})`}
                </span>
              </div>

              <div className="space-y-2.5">
                {a.formations.map((f) => (
                  <div
                    key={f.formation_id}
                    className="flex items-center gap-4 bg-slate-50 rounded-xl px-4 py-3 flex-wrap"
                  >
                    <div className="font-semibold text-sm text-ink w-32 truncate">{f.formation_titre}</div>

                    <div className="flex-1 min-w-[120px]">
                      <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-sky rounded-full" style={{ width: `${f.progression_percent}%` }} />
                      </div>
                      <div className="text-xs text-ink-faint mt-1">
                        {f.progression_percent}% · {f.cours_completes}/{f.total_cours} cours
                      </div>
                    </div>

                    {f.score_moyen_quiz !== null && (
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          f.score_moyen_quiz >= 50 ? "bg-green/10 text-green-dark" : "bg-red/10 text-red"
                        }`}
                      >
                        Quiz : {f.score_moyen_quiz}%
                      </span>
                    )}

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        f.termine_le ? "bg-green/10 text-green-dark" : "bg-amber/10 text-amber"
                      }`}
                    >
                      {f.termine_le ? "✅ Terminé" : "En cours"}
                    </span>

                    <button
                      onClick={() => navigate(`/apprenants/${a.user_id}`)}
                      className="text-xs font-bold text-violet"
                    >
                      📊 Voir réponses & chats
                    </button>
                    <button
                      onClick={() => handleContact(f.formation_id, a.user_id)}
                      disabled={startAsFormateur.isPending}
                      className="text-xs font-bold text-sky disabled:opacity-50"
                    >
                      💬 Contacter
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
