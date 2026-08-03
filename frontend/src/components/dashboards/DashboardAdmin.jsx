import { motion } from "framer-motion";
import {
  Building2, Users, GraduationCap, BookOpen, CheckCircle2, FileEdit,
  Award, Brain, TrendingUp, TrendingDown, Flame, Star, Target, BookMarked,
} from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { useAdminDashboardComplet } from "../../hooks/useDashboard";

const COLORS = { admin: "#7C3AED", responsable: "#2563EB", formateur: "#06B6D4", apprenant: "#F59E0B" };

export default function DashboardAdmin() {
  const { data, isLoading } = useAdminDashboardComplet();

  if (isLoading) return <SkeletonDashboard />;
  if (!data) return <div className="text-center py-16 text-ink-faint">Impossible de charger le dashboard.</div>;

  const { kpis, evolution_inscriptions, repartition_utilisateurs, formations_publiees_par_mois,
    progression_moyenne_par_mois, top_formations, stats_rapides, agences_stats } = data;

  const doughnutData = [
    { name: "Admin", value: repartition_utilisateurs.admin, color: COLORS.admin },
    { name: "Responsables", value: repartition_utilisateurs.responsable, color: COLORS.responsable },
    { name: "Formateurs", value: repartition_utilisateurs.formateur, color: COLORS.formateur },
    { name: "Apprenants", value: repartition_utilisateurs.apprenant, color: COLORS.apprenant },
  ];

  return (
    <div className="space-y-6 pb-10">
      {/* ─── Header ─── */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-extrabold text-2xl text-slate-900">Bonjour Admin 👋</h1>
        <p className="text-slate-500 mt-1">Voici les statistiques de la plateforme SmartLearn Kids.</p>
      </motion.div>

      {/* ─── KPI Cards ─── */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <KPICard icon={Building2} label="Agences" kpi={kpis.agences} gradient="from-blue-500 to-blue-600" />
        <KPICard icon={Users} label="Utilisateurs" kpi={kpis.utilisateurs} gradient="from-violet-500 to-violet-600" />
        <KPICard icon={GraduationCap} label="Formateurs" kpi={kpis.formateurs} gradient="from-cyan-500 to-cyan-600" />
        <KPICard icon={Users} label="Apprenants" kpi={kpis.apprenants} gradient="from-amber-500 to-orange-500" />
        <KPICard icon={BookOpen} label="Formations" kpi={kpis.formations} gradient="from-blue-600 to-violet-600" />
        <KPICard icon={CheckCircle2} label="Publiées" kpi={kpis.formations_publiees} gradient="from-emerald-500 to-emerald-600" />
        <KPICard icon={FileEdit} label="Brouillons" kpi={kpis.formations_brouillon} gradient="from-slate-400 to-slate-500" />
        <KPICard icon={Award} label="Certificats" kpi={kpis.certificats} gradient="from-amber-400 to-amber-500" />
        <KPICard icon={Brain} label="Quiz réalisés" kpi={kpis.quiz_realises} gradient="from-violet-500 to-purple-600" />
        <KPICard icon={Target} label="Taux réussite moy." kpi={kpis.taux_reussite_moyen} suffix="%" gradient="from-cyan-500 to-blue-500" />
      </div>

      {/* ─── Graphiques ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ChartCard title="📈 Évolution des inscriptions">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={evolution_inscriptions}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="mois" tick={{ fontSize: 11, fill: "#94A3B8" }} />
              <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} />
              <Tooltip contentStyle={{ borderRadius: 16, border: "none", boxShadow: "0 8px 24px rgba(0,0,0,0.1)" }} />
              <Line type="monotone" dataKey="valeur" stroke="#2563EB" strokeWidth={3} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="🧑‍🤝‍🧑 Répartition des utilisateurs">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={doughnutData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
                {doughnutData.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 16, border: "none", boxShadow: "0 8px 24px rgba(0,0,0,0.1)" }} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="📚 Formations publiées / mois">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={formations_publiees_par_mois}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="mois" tick={{ fontSize: 11, fill: "#94A3B8" }} />
              <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} />
              <Tooltip contentStyle={{ borderRadius: 16, border: "none", boxShadow: "0 8px 24px rgba(0,0,0,0.1)" }} />
              <Bar dataKey="valeur" fill="#7C3AED" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="📊 Progression moyenne des apprenants">
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={progression_moyenne_par_mois}>
              <defs>
                <linearGradient id="progGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="mois" tick={{ fontSize: 11, fill: "#94A3B8" }} />
              <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} />
              <Tooltip contentStyle={{ borderRadius: 16, border: "none", boxShadow: "0 8px 24px rgba(0,0,0,0.1)" }} />
              <Area type="monotone" dataKey="valeur" stroke="#06B6D4" strokeWidth={3} fill="url(#progGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* ─── Stats rapides ─── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MiniStat icon={Flame} emoji="🔥" label="Formation la plus populaire" value={stats_rapides.formation_plus_populaire || "—"} small />
        <MiniStat icon={Target} emoji="🎯" label="Taux de complétion" value={`${stats_rapides.taux_completion_global}%`} />
        <MiniStat icon={BookMarked} emoji="📚" label="Cours suivis / apprenant" value={stats_rapides.nombre_moyen_cours_suivis} />
        <MiniStat icon={Star} emoji="🏆" label="Certificats aujourd'hui" value={stats_rapides.certificats_delivres_aujourdhui} />
      </div>

      {/* ─── Top formations + Agences ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-5">
        <div className="bg-white rounded-[20px] shadow-[0_2px_20px_rgba(0,0,0,0.04)] border border-slate-100 p-6">
          <h3 className="font-extrabold text-slate-900 mb-4">🏆 Top formations</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[11px] uppercase text-slate-400 border-b border-slate-100">
                  <th className="pb-2 pr-3">Formation</th>
                  <th className="pb-2 pr-3">Inscrits</th>
                  <th className="pb-2 pr-3">Progression</th>
                  <th className="pb-2 pr-3">Réussite</th>
                  <th className="pb-2">État</th>
                </tr>
              </thead>
              <tbody>
                {top_formations.map((f) => (
                  <tr key={f.id} className="border-b border-slate-50 last:border-0">
                    <td className="py-3 pr-3 font-semibold text-sm text-slate-800">{f.titre}</td>
                    <td className="py-3 pr-3 text-sm text-slate-500">{f.nombre_inscrits}</td>
                    <td className="py-3 pr-3 w-32">
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-blue-500 to-violet-500 rounded-full" style={{ width: `${f.progression_moyenne}%` }} />
                      </div>
                      <span className="text-[10px] text-slate-400">{f.progression_moyenne}%</span>
                    </td>
                    <td className="py-3 pr-3">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        f.taux_reussite >= 60 ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
                      }`}>
                        {f.taux_reussite}%
                      </span>
                    </td>
                    <td className="py-3">
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-600">Publiée</span>
                    </td>
                  </tr>
                ))}
                {top_formations.length === 0 && (
                  <tr><td colSpan={5} className="text-center py-6 text-slate-400 text-sm">Aucune donnée pour l'instant.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-[20px] shadow-[0_2px_20px_rgba(0,0,0,0.04)] border border-slate-100 p-6">
          <h3 className="font-extrabold text-slate-900 mb-4">📍 Répartition par agence</h3>
          <div className="space-y-3">
            {agences_stats.map((a) => (
              <div key={a.nom} className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 flex-shrink-0">
                  <Building2 size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm text-slate-800 truncate">{a.nom}</div>
                  <div className="text-[11px] text-slate-400">{a.ville}</div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-xs font-bold text-slate-700">{a.nombre_utilisateurs} 👥</div>
                  <div className="text-[10px] text-slate-400">{a.nombre_formations} formations</div>
                </div>
              </div>
            ))}
            {agences_stats.length === 0 && (
              <p className="text-center text-slate-400 text-sm py-6">Aucune agence pour l'instant.</p>
            )}
          </div>
        </div>
      </div>

      <div className="text-center text-[11px] text-slate-400">
        Dernière synchronisation : à l'instant
      </div>
    </div>
  );
}

function KPICard({ icon: Icon, label, kpi, gradient, suffix = "" }) {
  const positif = kpi.variation_percent >= 0;
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`bg-gradient-to-br ${gradient} rounded-[20px] p-5 text-white shadow-lg relative overflow-hidden cursor-default`}
    >
      <div className="absolute -right-4 -top-4 w-20 h-20 bg-white/10 rounded-full" />
      <Icon size={22} className="opacity-90 mb-3" />
      <div className="font-extrabold text-2xl">{kpi.valeur}{suffix}</div>
      <div className="text-[11px] opacity-85 font-semibold mt-0.5">{label}</div>
      <div className="flex items-center gap-1 mt-2 text-[11px] font-bold">
        {positif ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
        {positif ? "+" : ""}{kpi.variation_percent}%
        <span className="opacity-70 font-medium ml-0.5">vs 30j</span>
      </div>
    </motion.div>
  );
}

function ChartCard({ title, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-[20px] shadow-[0_2px_20px_rgba(0,0,0,0.04)] border border-slate-100 p-5"
    >
      <h3 className="font-extrabold text-slate-900 text-sm mb-3">{title}</h3>
      {children}
    </motion.div>
  );
}

function MiniStat({ emoji, label, value, small }) {
  return (
    <motion.div whileHover={{ scale: 1.03 }} className="bg-white rounded-[20px] border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.04)] p-4 text-center">
      <div className="text-2xl mb-1.5">{emoji}</div>
      <div className={`font-extrabold text-slate-900 ${small ? "text-sm" : "text-xl"} truncate`}>{value}</div>
      <div className="text-[10px] text-slate-400 font-semibold mt-1">{label}</div>
    </motion.div>
  );
}

function SkeletonDashboard() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-64 bg-slate-200 rounded-lg" />
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="h-28 bg-slate-200 rounded-[20px]" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-64 bg-slate-200 rounded-[20px]" />
        ))}
      </div>
    </div>
  );
}