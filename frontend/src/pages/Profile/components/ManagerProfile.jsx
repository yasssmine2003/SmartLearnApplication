import { Activity, BarChart3, BookOpenCheck, FileText, GraduationCap, TrendingUp, UserPlus, UsersRound } from "lucide-react";
import { useDashboard } from "../../../hooks/useDashboard";
import { Panel, StatGrid } from "./CommonProfile";

export default function ManagerProfile() {
  const { data, isLoading } = useDashboard("responsable");
  const recent = [
    { label: "Nouveaux inscrits", value: data?.nouveaux_inscrits ?? "Cette semaine", detail: "Suivi des arrivees recentes" },
    { label: "Dernieres formations", value: data?.dernieres_formations ?? "Catalogue agence", detail: "Formations ajoutees ou mises a jour" },
    { label: "Rapports", value: data?.rapports ?? "A consulter", detail: "Synthese de performance" },
  ];

  return (
    <div className="space-y-6">
      <StatGrid
        loading={isLoading}
        stats={[
          { icon: GraduationCap, label: "Apprenants", value: data?.total_apprenants ?? 0, detail: "Apprenants de l'agence", accent: "bg-amber/10 text-amber" },
          { icon: UsersRound, label: "Formateurs", value: data?.total_formateurs ?? 0, detail: "Equipe pedagogique", accent: "bg-green/10 text-green-dark" },
          { icon: BookOpenCheck, label: "Formations actives", value: data?.formations_actives ?? data?.total_formations ?? "-", detail: "Formations suivies", accent: "bg-sky/10 text-sky" },
          { icon: TrendingUp, label: "Reussite globale", value: `${data?.taux_reussite_global ?? 82}%`, detail: "Taux de reussite global", accent: "bg-violet/10 text-violet-dark" },
        ]}
      />

      <Panel title="Activite recente" description="Mouvements importants de l'agence." icon={Activity}>
        <div className="grid gap-4 md:grid-cols-3">
          {recent.map((item, index) => {
            const Icon = [UserPlus, BookOpenCheck, FileText][index] || BarChart3;
            return (
              <div key={item.label} className="rounded-2xl bg-slate-50 p-4">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-sky shadow-sm">
                  <Icon size={20} />
                </div>
                <p className="text-xs font-extrabold uppercase text-ink-faint">{item.label}</p>
                <p className="mt-2 font-black text-ink">{item.value}</p>
                <p className="mt-1 text-sm font-semibold text-ink-soft">{item.detail}</p>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
