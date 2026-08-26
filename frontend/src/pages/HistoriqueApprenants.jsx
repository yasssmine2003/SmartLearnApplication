import { useEffect, useState } from "react";
import { Award, BookOpen, CheckCircle2, Clock3, Download, History, Sparkles } from "lucide-react";
import PageHeader from "../components/PageHeader";
import api from "../services/api";
import { useAuthStore } from "../store/authStore";
import { useMesFormations } from "../hooks/useProgression";
import { useMesBadgesCount } from "../hooks/useBadges";
import { Panel, ProgressBar, StatCard } from "./Profile/components/CommonProfile";

const dateLabel = (value) => new Date(value).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" });

export default function HistoriqueApprenants() {
  const user = useAuthStore((state) => state.user);
  const { data: formations = [] } = useMesFormations();
  const { data: badges } = useMesBadgesCount();
  const [sessions, setSessions] = useState([]);
  useEffect(() => { api.get("/api/v1/auth/login-history").then(({ data }) => setSessions(data)).catch(() => {}); }, []);
  const average = Math.round(formations.reduce((sum, item) => sum + (item.progression_percent || 0), 0) / (formations.length || 1));
  const completed = formations.filter((item) => (item.progression_percent || 0) >= 100).length;
  const statCards = [
    { label: "Cours terminés", value: `${completed}/${formations.length}`, note: `${average}% d’avancement moyen`, icon: CheckCircle2, tone: "bg-green/10 text-green-dark" },
    { label: "Formations suivies", value: formations.length, note: "Dans ton parcours", icon: BookOpen, tone: "bg-sky/10 text-sky-dark" },
    { label: "Badges obtenus", value: badges?.count ?? 0, note: "Continue tes efforts", icon: Award, tone: "bg-amber/10 text-amber" },
    { label: "Sessions enregistrées", value: sessions.length, note: "Connexions sauvegardées", icon: Clock3, tone: "bg-violet/10 text-violet-dark" },
  ];
  return <div className="pb-8">
    <PageHeader title="Progression & Historique" subtitle="Un aperçu clair de tes apprentissages et de ton activité" backTo="/dashboard" backLabel="Tableau de bord" actions={<button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky to-violet px-4 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-sky/20 transition hover:-translate-y-0.5"><Download size={17} />Exporter mon rapport</button>} />
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#e9f7ff] via-white to-[#f1efff] p-6 shadow-sm ring-1 ring-sky/10 lg:p-8"><div className="absolute -right-16 -top-20 h-48 w-48 rounded-full bg-sky/10" /><div className="relative flex flex-col gap-6 sm:flex-row sm:items-center"><div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-sky to-violet text-2xl font-black text-white shadow-lg shadow-sky/25">{user?.full_name?.charAt(0)?.toUpperCase()}</div><div className="flex-1"><p className="text-xs font-extrabold uppercase tracking-widest text-sky-dark">Ton parcours d’apprentissage</p><h2 className="mt-1 text-2xl font-black text-ink">Bravo {user?.full_name?.split(" ")[0]} !</h2><p className="mt-1 text-sm font-semibold text-ink-soft">Chaque étape te rapproche de ton objectif.</p></div><div className="text-left sm:text-right"><div className="text-4xl font-black text-green-dark">{average}%</div><div className="text-xs font-bold text-ink-soft">avancement général</div></div></div><div className="relative mt-6 h-3 overflow-hidden rounded-full bg-white/80 shadow-inner"><div className="h-full rounded-full bg-gradient-to-r from-green to-[#65d89b] transition-all" style={{ width: `${average}%` }} /></div></section>
    <section className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{statCards.map(({ label, value, note, icon: Icon, tone }) => <StatCard key={label} label={label} value={value} detail={note} icon={Icon} accent={tone} />)}</section>
    <div className="mt-5 grid gap-5 xl:grid-cols-[1.15fr_.85fr]"><Panel title="Ma progression" description="Avancement par formation" icon={Sparkles}>{formations.length === 0 ? <div className="rounded-xl bg-slate-50 p-6 text-center text-sm font-semibold text-ink-faint">Aucune formation suivie.</div> : <div className="space-y-5">{formations.map((formation) => <div key={formation.id}><div className="mb-2 flex items-center justify-between gap-3"><span className="truncate text-sm font-extrabold text-ink">{formation.titre}</span><span className="text-xs font-black text-sky-dark">{formation.progression_percent || 0}%</span></div><ProgressBar value={formation.progression_percent || 0} /></div>)}</div>}</Panel>
      <Panel title="Mes connexions" description="Historique récent de tes sessions" icon={History}>{sessions.length === 0 ? <div className="rounded-xl bg-slate-50 p-6 text-center text-sm font-semibold text-ink-faint">Aucune connexion enregistrée.</div> : <div className="relative ml-2 space-y-4 border-l-2 border-slate-100 pl-5">{sessions.map((session) => <div key={session.id} className="relative"><span className={`absolute -left-[27px] top-1 h-3 w-3 rounded-full ring-4 ring-white ${session.logout_at ? "bg-slate-300" : "bg-green"}`} /><div className="rounded-xl bg-slate-50 p-3"><div className="text-sm font-extrabold text-ink">{session.logout_at ? "Session terminée" : "Session active"}</div><div className="mt-1 text-xs font-semibold text-ink-soft">Connexion · {dateLabel(session.login_at)}</div>{session.logout_at && <div className="text-xs font-semibold text-ink-faint">Déconnexion · {dateLabel(session.logout_at)}</div>}</div></div>)}</div>}</Panel></div>
    <footer className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-slate-200 pt-5 text-xs font-extrabold text-ink-faint"><a href="/courses" className="transition hover:text-sky">Cours</a><a href="/messagerie" className="transition hover:text-sky">Messagerie</a><a href="/badges" className="transition hover:text-sky">Badges</a><span>© SmartKids · Confidentialité</span></footer>
  </div>;
}
