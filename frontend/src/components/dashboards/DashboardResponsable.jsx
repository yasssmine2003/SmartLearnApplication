export default function DashboardResponsable({ data }) {
    const cards = [
      { emoji: "👥", label: "Utilisateurs de l'agence", value: data.total_utilisateurs, color: "sky" },
      { emoji: "👨‍🏫", label: "Formateurs", value: data.total_formateurs, color: "green" },
      { emoji: "🎓", label: "Apprenants", value: data.total_apprenants, color: "amber" },
    ];
  
    return (
      <div>
        <div className="bg-gradient-to-br from-[#2bb6d6] via-sky to-violet rounded-3xl p-7 text-white mb-6 shadow-[0_10px_26px_rgba(59,127,245,0.16)]">
          <h2 className="font-extrabold text-2xl">🏢 {data.agence_nom}</h2>
          <p className="opacity-90 mt-1">Vue d'ensemble de ton agence</p>
        </div>
  
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {cards.map((c) => (
            <div key={c.label} className={`bg-white rounded-2xl p-6 shadow-[0_6px_18px_rgba(30,41,59,0.05)] text-center border border-slate-200/70 border-t-4 border-${c.color}`}>
              <div className="text-3xl mb-2">{c.emoji}</div>
              <div className="font-black text-3xl text-ink">{c.value}</div>
              <div className="text-xs text-ink-soft font-semibold mt-1">{c.label}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }
