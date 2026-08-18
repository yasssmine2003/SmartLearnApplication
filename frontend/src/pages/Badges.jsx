import { useNavigate } from "react-router-dom";
import { useMesBadges } from "../hooks/useBadges";
import PageHeader from "../components/PageHeader";

const CATEGORY_LABELS = {
  cours: "Cours",
  formation: "Formations",
  quiz: "Quiz",
  performance: "Performance",
  certificat: "Certificats",
};

export default function Badges() {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useMesBadges();

  if (isLoading) {
    return <div className="text-center py-16 text-ink-faint">Chargement de tes badges...</div>;
  }

  if (isError || !data) {
    return (
      <div className="text-center py-16 text-ink-faint">
        Impossible de charger tes badges. Réessaie plus tard.
      </div>
    );
  }

  const obtained = data.badges.filter((b) => b.obtenu);
  const locked = data.badges.filter((b) => !b.obtenu);

  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader
        title="🏅 Mes badges"
        subtitle="Collectionne tes récompenses en apprenant !"
        backTo="/dashboard"
        backLabel="Tableau de bord"
      />

      {/* En-tête récompenses */}
      <div className="bg-gradient-to-br from-violet via-purple to-orange rounded-3xl p-6 mb-6 text-white relative overflow-hidden">
        <div className="absolute w-40 h-40 bg-white/10 rounded-full -right-10 -top-10" />
        <div className="relative flex items-center gap-5">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-4xl">🏆</div>
          <div>
            <div className="text-3xl font-black">{data.total_obtenus} / {data.badges.length}</div>
            <div className="opacity-90 font-semibold">badges débloqués</div>
          </div>
          <div className="ml-auto hidden sm:block opacity-90 text-sm font-semibold">
            Continue d'apprendre pour tous les collectionner !
          </div>
        </div>
      </div>

      {/* Badges obtenus */}
      <h3 className="font-extrabold text-lg text-ink mb-3">✨ Débloqués</h3>
      {obtained.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center text-ink-faint shadow-sm mb-6">
          Tu n'as pas encore de badge. Termine ton premier cours pour commencer !
          <button
            onClick={() => navigate("/courses")}
            className="block mx-auto mt-3 bg-gradient-to-br from-sky to-violet text-white rounded-xl px-5 py-2 font-bold text-sm"
          >
            Découvrir le catalogue →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 mb-8">
          {obtained.map((item) => (
            <div
              key={item.badge.code}
              className="bg-white rounded-2xl p-4 text-center border border-slate-100 shadow-sm animate-bounce-in"
            >
              <div className="text-4xl mb-2">{item.badge.emoji}</div>
              <div className="font-extrabold text-ink text-sm">{item.badge.nom}</div>
              <div className="text-[11px] text-ink-faint mt-1">{item.badge.description}</div>
              <div className="mt-2 inline-block bg-green/10 text-green-dark rounded-full px-2.5 py-0.5 text-[10px] font-bold">
                {CATEGORY_LABELS[item.badge.categorie] || item.badge.categorie}
              </div>
              {item.obtenu_le && (
                <div className="text-[10px] text-ink-faint mt-1.5">
                  🗓 {new Date(item.obtenu_le).toLocaleDateString("fr-FR")}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Badges verrouillés */}
      {locked.length > 0 && (
        <>
          <h3 className="font-extrabold text-lg text-ink mb-3">🔒 À débloquer</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {locked.map((item) => (
              <div
                key={item.badge.code}
                className="bg-white rounded-2xl p-4 text-center border border-slate-100 shadow-sm opacity-60 grayscale"
              >
                <div className="text-4xl mb-2">{item.badge.emoji}</div>
                <div className="font-extrabold text-ink text-sm">{item.badge.nom}</div>
                <div className="text-[11px] text-ink-faint mt-1">{item.badge.description}</div>
                <div className="mt-2 inline-block bg-slate-100 text-ink-faint rounded-full px-2.5 py-0.5 text-[10px] font-bold">
                  {CATEGORY_LABELS[item.badge.categorie] || item.badge.categorie}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
