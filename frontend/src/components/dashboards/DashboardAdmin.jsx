export default function DashboardAdmin({ data }) {
    const cards = [
      { emoji: "🏢", label: "Agences", value: data.total_agences, color: "sky" },
      { emoji: "👥", label: "Utilisateurs", value: data.total_utilisateurs, color: "violet" },
      { emoji: "👨‍🏫", label: "Formateurs", value: data.total_formateurs, color: "green" },
      { emoji: "🎓", label: "Apprenants", value: data.total_apprenants, color: "amber" },
      { emoji: "📚", label: "Formations", value: data.total_formations, color: "orange" },
      { emoji: "✅", label: "Publiées", value: data.formations_publiees, color: "green" },
      { emoji: "📝", label: "Brouillons", value: data.formations_brouillon, color: "ink-faint" },
    ];
  
    return (
      <div>
        <div className="bg-gradient-to-br from-[#1E3A8A] via-sky to-violet rounded-3xl p-7 text-white mb-6">
          <h2 className="font-extrabold text-2xl">📊 Vue d'ensemble CNIPE</h2>
          <p className="opacity-90 mt-1">Statistiques globales de la plateforme</p>
        </div>
  
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {cards.map((c) => (
            <div key={c.label} className={`bg-white rounded-2xl p-5 shadow-sm border-l-4 border-${c.color}`}>
              <div className="text-2xl mb-2">{c.emoji}</div>
              <div className="font-black text-3xl text-ink">{c.value}</div>
              <div className="text-xs text-ink-soft font-semibold mt-1">{c.label}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }