import { Award, ExternalLink } from "lucide-react";
import { useMyCertificats } from "../../../hooks/useCertificat";
import { Panel } from "./CommonProfile";

export default function LearnerProfile() {
  const { data: certificats = [], isLoading } = useMyCertificats();
  return (
    <Panel title="Mes certificats" description="Tes certificats validés sont disponibles ici." icon={Award}>
      {isLoading ? <p className="text-sm font-semibold text-ink-faint">Chargement...</p> : certificats.length === 0 ? (
        <div className="rounded-2xl bg-slate-50 p-5 text-sm font-semibold text-ink-soft">Aucun certificat obtenu pour le moment. Termine une formation pour débloquer ton premier certificat.</div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {certificats.map((certificat) => (
            <div key={certificat.id} className="flex items-center gap-3 rounded-2xl border border-amber/15 bg-amber/5 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber/15 text-amber"><Award size={20} /></div>
              <div className="min-w-0 flex-1"><p className="truncate font-extrabold text-ink">{certificat.formation_titre || certificat.titre || "Certificat"}</p><p className="text-xs font-semibold text-ink-faint">Certificat obtenu</p></div>
              {certificat.id && <ExternalLink size={16} className="text-amber" />}
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}
