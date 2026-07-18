import { useParams } from "react-router-dom";
import { useAgences, useAgenceStats } from "../hooks/useAgences";

export default function AgenceDetail() {
  const { id } = useParams();
  const { data: agences } = useAgences();
  const { data: stats, isLoading } = useAgenceStats(id);
  const agence = agences?.find((a) => a.id === id);

  const CARDS = [
    { key: "total_users", label: "Total utilisateurs", emoji: "👥", color: "sky" },
    { key: "total_responsables", label: "Responsables", emoji: "🧑‍💼", color: "violet" },
    { key: "total_formateurs", label: "Formateurs", emoji: "👨‍🏫", color: "green" },
    { key: "total_apprenants", label: "Apprenants", emoji: "🎓", color: "amber" },
  ];

  return (
    <div>
      <h2 className="font-extrabold text-xl text-ink mb-1">🏢 {agence?.nom || "Agence"}</h2>
      <p className="text-ink-soft text-sm mb-6">📍 {agence?.ville}</p>

      {isLoading ? (
        <div className="text-center py-16 text-ink-faint">Chargement des statistiques...</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {CARDS.map((c) => (
            <div key={c.key} className={`bg-${c.color}/10 border border-${c.color}/20 rounded-2xl p-5 text-center`}>
              <div className="text-3xl mb-2">{c.emoji}</div>
              <div className={`font-black text-2xl text-${c.color}`}>{stats?.[c.key] ?? 0}</div>
              <div className="text-xs text-ink-soft font-semibold mt-1">{c.label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}