import { useNavigate } from "react-router-dom";
import { useMesBadgesCount } from "../../hooks/useBadges";
import { useRecommendations } from "../../hooks/useRecommendations";

export default function DashboardApprenant({ data, user }) {
  const navigate = useNavigate();
  const { data: badgesData } = useMesBadgesCount();
  const badgesCount = badgesData?.count ?? 0;
  const { data: recommandations } = useRecommendations();

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-gradient-to-br from-[#1E3A8A] via-sky to-violet rounded-3xl p-7 text-white relative overflow-hidden">
        <div className="absolute w-56 h-56 bg-white/10 rounded-full -right-12 -top-16" />
        <div className="relative">
          <h2 className="font-extrabold text-2xl mb-1.5">Salut {user?.full_name?.split(" ")[0] || "toi"} 👋</h2>
          <p className="opacity-90">
            {data.formations_en_cours.length > 0
              ? `Tu as ${data.formations_en_cours.length} formation(s) en cours. Continue comme ça !`
              : "Explore le catalogue pour commencer une formation !"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3.5">
        <div className="bg-sky/10 border border-sky/20 rounded-2xl p-4 text-center">
          <div className="text-2xl mb-1">📚</div>
          <div className="font-black text-2xl text-sky">{data.formations_en_cours.length}</div>
          <div className="text-[11px] text-ink-soft font-semibold mt-0.5">En cours</div>
        </div>
        <div className="bg-green/10 border border-green/20 rounded-2xl p-4 text-center">
          <div className="text-2xl mb-1">✅</div>
          <div className="font-black text-2xl text-green">{data.total_formations_terminees}</div>
          <div className="text-[11px] text-ink-soft font-semibold mt-0.5">Terminées</div>
        </div>
        <div className="bg-amber/10 border border-amber/20 rounded-2xl p-4 text-center">
          <div className="text-2xl mb-1">🏆</div>
          <div className="font-black text-2xl text-amber">{data.total_certificats}</div>
          <div className="text-[11px] text-ink-soft font-semibold mt-0.5">Certificats</div>
        </div>
      </div>

      <div>
        <h3 className="font-extrabold text-lg text-ink mb-3.5">📖 Continuer l'apprentissage</h3>
        {data.formations_en_cours.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center text-ink-faint shadow-sm">
            Aucune formation en cours pour le moment.
            <button
              onClick={() => navigate("/courses")}
              className="block mx-auto mt-3 bg-gradient-to-br from-sky to-violet text-white rounded-xl px-5 py-2 font-bold text-sm"
            >
              Découvrir le catalogue →
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3.5">
            {data.formations_en_cours.map((f) => (
              <div
                key={f.id}
                onClick={() => navigate(`/courses/${f.id}`)}
                className="bg-white rounded-2xl p-4.5 flex items-center gap-3.5 shadow-sm cursor-pointer hover:shadow-md transition"
              >
                <div className="bg-sky/10 rounded-2xl w-14 h-14 flex items-center justify-center text-2xl flex-shrink-0">📘</div>
                <div className="flex-1 min-w-0">
                  <div className="font-extrabold text-ink mb-1.5 truncate">{f.titre}</div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-sky rounded-full" style={{ width: `${f.progression_percent}%` }} />
                  </div>
                  <div className="text-xs text-ink-soft mt-1">{f.progression_percent}%</div>
                </div>
              </div>
            ))}
          </div>
        )}
        {recommandations?.length > 0 && (
  <div>
    <h3 className="font-bold text-sm text-ink-soft uppercase tracking-wide mb-3">🎯 Recommandé pour toi</h3>
    <div className="grid sm:grid-cols-2 gap-3.5">
      {recommandations.map((r) => (
        <div
          key={r.formation_id}
          onClick={() => navigate(`/courses/${r.formation_id}`)}
          className="bg-white rounded-2xl p-4.5 border border-slate-100 hover:border-sky/40 transition cursor-pointer"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-bold text-ink text-sm">{r.titre}</span>
            <span className="text-[10px] font-bold text-violet bg-violet/10 rounded-full px-2 py-0.5">
              {Math.round(r.score * 100)}% match
            </span>
          </div>
          <p className="text-xs text-ink-soft">{r.raison}</p>
        </div>
      ))}
    </div>
  </div>
)}
      </div>

<div className="grid sm:grid-cols-2 gap-4.5">
        <div className="bg-gradient-to-br from-orange to-amber rounded-[22px] p-6 text-white">
          <div className="text-4xl mb-2">🧩</div>
          <div className="font-extrabold text-lg mb-1">Découvrir de nouvelles formations</div>
          <div className="opacity-90 text-sm mb-4">Scratch, Python, Robotique, IA et plus encore</div>
          <button onClick={() => navigate("/courses")} className="bg-white text-orange rounded-xl px-4 py-2 font-extrabold text-sm">
            Voir le catalogue →
          </button>
        </div>
        <div className="bg-gradient-to-br from-violet-dark to-violet rounded-[22px] p-6 text-white">
          <div className="text-4xl mb-2">🤖</div>
          <div className="font-extrabold text-lg mb-1">Besoin d'aide ?</div>
          <div className="opacity-90 text-sm mb-4">Nova, ton tuteur IA, est toujours disponible</div>
          <button onClick={() => navigate("/ai-tutor")} className="bg-white text-violet-dark rounded-xl px-4 py-2 font-extrabold text-sm">
            Discuter 💬
          </button>
        </div>
      </div>

      {/* Badges de motivation */}
      <button
        onClick={() => navigate("/badges")}
        className="w-full bg-gradient-to-br from-violet to-purple rounded-3xl p-6 text-white text-left relative overflow-hidden hover:shadow-lg transition"
      >
        <div className="absolute w-40 h-40 bg-white/10 rounded-full -right-8 -bottom-10" />
        <div className="relative flex items-center gap-4">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0">🏅</div>
          <div className="flex-1">
            <div className="font-extrabold text-lg">Mes badges</div>
            <div className="opacity-90 text-sm">
              {badgesCount > 0
                ? `Tu as débloqué ${badgesCount} badge(s). Continue comme ça !`
                : "Termine des cours et des quiz pour gagner des badges !"}
            </div>
          </div>
          <div className="text-2xl opacity-80">→</div>
        </div>
      </button>
    </div>
  );
}