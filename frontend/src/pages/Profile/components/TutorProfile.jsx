import { Award, BookOpenCheck, Eye, MessageCircle, TrendingUp, UsersRound } from "lucide-react";
import { Panel, ProgressBar, StatGrid } from "./CommonProfile";

const children = [
  { name: "Yahia", age: 8, progress: 70, course: "Les animaux", status: "Cours actuel" },
  { name: "Sara", age: 10, progress: 92, course: "Aujourd'hui", status: "Derniere connexion" },
];

export default function TutorProfile() {
  const average = Math.round(children.reduce((sum, child) => sum + child.progress, 0) / children.length);

  return (
    <div className="space-y-6">
      <StatGrid
        stats={[
          { icon: UsersRound, label: "Enfants suivis", value: children.length, detail: "Profils rattaches au tuteur", accent: "bg-sky/10 text-sky" },
          { icon: TrendingUp, label: "Progression", value: `${average}%`, detail: "Progression moyenne des enfants", accent: "bg-green/10 text-green-dark" },
          { icon: BookOpenCheck, label: "Formations", value: 5, detail: "Completees par les enfants", accent: "bg-violet/10 text-violet-dark" },
          { icon: Award, label: "Certificats", value: 3, detail: "Obtenus par les enfants", accent: "bg-amber/10 text-amber" },
          { icon: MessageCircle, label: "Messages", value: 2, detail: "Messages non lus", accent: "bg-orange/10 text-orange-dark" },
        ]}
      />

      <Panel title="Mes enfants" description="Suivi rapide de la progression." icon={UsersRound}>
        <div className="grid gap-4 md:grid-cols-2">
          {children.map((child) => (
            <div key={child.name} className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xl font-black text-ink">{child.name}</p>
                  <p className="text-sm font-semibold text-ink-soft">{child.age} ans</p>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-sky shadow-sm">{child.progress}%</span>
              </div>
              <div className="mt-4">
                <ProgressBar value={child.progress} />
              </div>
              <p className="mt-4 text-xs font-extrabold uppercase text-ink-faint">{child.status}</p>
              <p className="mt-1 font-black text-ink">{child.course}</p>
              <button className="mt-4 inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-slate-700">
                <Eye size={17} />
                Voir le detail
              </button>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
