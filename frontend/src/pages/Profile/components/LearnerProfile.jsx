import { Award, BadgeCheck, BookOpenCheck, Clock, Sparkles, Trophy } from "lucide-react";
import { useMyCertificats } from "../../../hooks/useCertificat";
import { useMesFormations } from "../../../hooks/useProgression";
import { useMesBadgesCount } from "../../../hooks/useBadges";
import { Panel, ProgressBar, StatGrid } from "./CommonProfile";
import { getProgressValue } from "./profileUtils";

export default function LearnerProfile() {
  const { data: formations = [], isLoading: loadingFormations } = useMesFormations();
  const { data: certificats = [], isLoading: loadingCertificats } = useMyCertificats();
  const { data: badgesCountData, isLoading: loadingBadges } = useMesBadgesCount();
  const badgesCount = badgesCountData?.count ?? 0;
  const items = Array.isArray(formations) ? formations : [];
  const average = items.length ? Math.round(items.reduce((sum, item) => sum + getProgressValue(item), 0) / items.length) : 0;
  const completed = items.filter((item) => getProgressValue(item) >= 100).length;
  const certificatesCount = Array.isArray(certificats) ? certificats.length : 0;
  const currentCourse = items.find((item) => getProgressValue(item) > 0 && getProgressValue(item) < 100) || items[0];
  const lastCertificate = Array.isArray(certificats) ? certificats[0] : null;

  return (
    <div className="space-y-6">
<StatGrid
        loading={loadingFormations || loadingCertificats || loadingBadges}
        stats={[
          { icon: BookOpenCheck, label: "Formations", value: items.length, detail: `${average}% de progression moyenne`, accent: "bg-sky/10 text-sky" },
          { icon: Sparkles, label: "Terminees", value: completed, detail: "Formations completees a 100%", accent: "bg-green/10 text-green-dark" },
          { icon: Award, label: "Certificats", value: certificatesCount, detail: "Certificats obtenus", accent: "bg-amber/10 text-amber" },
          { icon: Trophy, label: "Badges", value: badgesCount, detail: "Badges gagnes", accent: "bg-violet/10 text-violet-dark" },
          { icon: Clock, label: "Temps", value: "12h", detail: "Temps d'apprentissage estime", accent: "bg-orange/10 text-orange-dark" },
        ]}
      />

      <Panel title="Activite recente" description="Dernier cours, quiz et certificat." icon={BadgeCheck}>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-extrabold uppercase text-ink-faint">Dernier cours suivi</p>
            <p className="mt-2 font-black text-ink">{currentCourse?.titre || "Aucun cours commence"}</p>
            <div className="mt-3">
              <ProgressBar value={getProgressValue(currentCourse)} />
            </div>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-extrabold uppercase text-ink-faint">Dernier quiz</p>
            <p className="mt-2 font-black text-ink">Quiz de progression</p>
            <p className="mt-1 text-sm font-semibold text-ink-soft">{average}% de moyenne actuelle</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-extrabold uppercase text-ink-faint">Dernier certificat</p>
            <p className="mt-2 font-black text-ink">{lastCertificate?.formation_titre || lastCertificate?.titre || "Aucun certificat"}</p>
            <p className="mt-1 text-sm font-semibold text-ink-soft">{certificatesCount} certificat(s) au total</p>
          </div>
        </div>
      </Panel>
    </div>
  );
}
