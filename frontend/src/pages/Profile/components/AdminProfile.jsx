import { Award, BookOpen, Building2, ClipboardCheck, GraduationCap, LineChart, ShieldCheck, UsersRound } from "lucide-react";
import { useDashboard } from "../../../hooks/useDashboard";
import { Panel, ProgressBar, StatGrid } from "./CommonProfile";

function MiniChart({ label, value }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-xs font-extrabold uppercase text-ink-faint">{label}</p>
        <span className="text-sm font-black text-sky">{value}%</span>
      </div>
      <ProgressBar value={value} />
    </div>
  );
}

export default function AdminProfile() {
  const { data, isLoading } = useDashboard("admin");

  return (
    <div className="space-y-6">
      <StatGrid
        loading={isLoading}
        stats={[
          { icon: UsersRound, label: "Utilisateurs", value: data?.total_utilisateurs ?? 0, detail: "Tous les comptes", accent: "bg-violet/10 text-violet-dark" },
          { icon: Building2, label: "Agences", value: data?.total_agences ?? 0, detail: "Agences creees", accent: "bg-sky/10 text-sky" },
          { icon: GraduationCap, label: "Formateurs", value: data?.total_formateurs ?? 0, detail: "Profils formateurs", accent: "bg-green/10 text-green-dark" },
          { icon: ShieldCheck, label: "Responsables", value: data?.total_responsables ?? "-", detail: "Responsables d'agence", accent: "bg-orange/10 text-orange-dark" },
          { icon: BookOpen, label: "Formations", value: data?.total_formations ?? 0, detail: "Formations du catalogue", accent: "bg-amber/10 text-amber" },
          { icon: BookOpen, label: "Cours", value: data?.total_cours ?? "-", detail: "Cours publies", accent: "bg-sky/10 text-sky" },
          { icon: ClipboardCheck, label: "Quiz", value: data?.total_quiz ?? "-", detail: "Activites et quiz", accent: "bg-red/10 text-red" },
          { icon: Award, label: "Certificats", value: data?.total_certificats ?? "-", detail: "Certificats generes", accent: "bg-green/10 text-green-dark" },
        ]}
      />

      <Panel title="Graphiques" description="Vue globale des indicateurs de plateforme." icon={LineChart}>
        <div className="grid gap-4 md:grid-cols-3">
          <MiniChart label="Inscriptions/mois" value={data?.inscriptions_mois_percent ?? 68} />
          <MiniChart label="Utilisateurs par agence" value={data?.utilisateurs_agence_percent ?? 74} />
          <MiniChart label="Progression moyenne" value={data?.progression_moyenne ?? 81} />
        </div>
      </Panel>
    </div>
  );
}
