import { useNavigate } from "react-router-dom";

export default function DashboardFormateur({ data }) {
  const navigate = useNavigate();

  return (
    <div>
      <div className="bg-gradient-to-br from-violet-dark to-[#a78bfa] rounded-3xl p-7 text-white mb-6 shadow-[0_10px_26px_rgba(139,92,246,0.15)]">
        <h2 className="font-extrabold text-2xl">👨‍🏫 Mon espace formateur</h2>
        <p className="opacity-90 mt-1">
          {data.total_formations} formation(s) · {data.total_apprenants_touches} apprenant(s) au total
        </p>
      </div>

      <h3 className="font-extrabold text-lg text-ink mb-3">Mes formations</h3>

      {data.formations.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center text-ink-faint shadow-sm">
          Tu n'as pas encore créé de formation.
          <button
            onClick={() => navigate("/courses")}
            className="block mx-auto mt-3 bg-gradient-to-br from-sky to-violet text-white rounded-xl px-5 py-2 font-bold text-sm"
          >
            Créer ma première formation →
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {data.formations.map((f) => (
            <div
              key={f.id}
              onClick={() => navigate(`/courses/${f.id}`)}
              className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-[0_6px_18px_rgba(30,41,59,0.05)] hover:shadow-md transition cursor-pointer"
            >
              <div className="font-extrabold text-ink mb-3">{f.titre}</div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-ink-soft">👥 {f.nombre_inscrits} inscrit(s)</span>
                <span className="font-bold text-sky">{f.progression_moyenne}% en moyenne</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky to-violet rounded-full"
                  style={{ width: `${f.progression_moyenne}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
