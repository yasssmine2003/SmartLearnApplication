import { Award, BookOpen, BookOpenCheck, ClipboardCheck, Star, TrendingUp, UsersRound } from "lucide-react";
import { useDashboard } from "../../../hooks/useDashboard";
import { Panel, ProgressBar, StatGrid } from "./CommonProfile";

export default function TrainerProfile() {
  const { data, isLoading } = useDashboard("formateur");
  const formations = data?.formations || [];

  return (
    <div className="space-y-6">
      <StatGrid
        loading={isLoading}
        stats={[
          { icon: BookOpenCheck, label: "Formations creees", value: data?.total_formations ?? formations.length, detail: "Formations rattachees au formateur", accent: "bg-violet/10 text-violet-dark" },
          { icon: BookOpen, label: "Cours publies", value: data?.total_cours ?? "-", detail: "Cours disponibles", accent: "bg-sky/10 text-sky" },
          { icon: ClipboardCheck, label: "Quiz crees", value: data?.total_quiz ?? "-", detail: "Evaluations et activites", accent: "bg-orange/10 text-orange-dark" },
          { icon: UsersRound, label: "Apprenants", value: data?.total_apprenants_touches ?? 0, detail: "Nombre d'apprenants", accent: "bg-green/10 text-green-dark" },
          { icon: TrendingUp, label: "Reussite", value: `${data?.taux_reussite ?? 83}%`, detail: "Taux de reussite", accent: "bg-amber/10 text-amber" },
          { icon: Star, label: "Note moyenne", value: data?.note_moyenne ?? "4.7", detail: "Satisfaction moyenne", accent: "bg-red/10 text-red" },
        ]}
      />

      <Panel title="Mes formations" description="Performance moyenne par formation." icon={Award}>
        {formations.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 p-6 text-center text-sm font-semibold text-ink-soft">
            Aucune formation creee pour le moment.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {formations.map((formation) => (
              <div key={formation.id || formation.titre} className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-black text-ink">{formation.titre || "Formation"}</p>
                    <p className="mt-1 text-sm font-semibold text-ink-soft">{formation.nombre_inscrits ?? 0} apprenants</p>
                  </div>
                  <span className="text-lg font-black text-sky">{formation.progression_moyenne ?? 0}%</span>
                </div>
                <p className="mt-4 text-xs font-extrabold uppercase text-ink-faint">Progression moyenne</p>
                <div className="mt-2">
                  <ProgressBar value={formation.progression_moyenne} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
