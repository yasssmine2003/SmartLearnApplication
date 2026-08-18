import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFormations, useCreateFormation } from "../hooks/useFormations";
import { useRecommendations } from "../hooks/useRecommendations";
import { useAuthStore } from "../store/authStore";
import PageHeader from "../components/PageHeader";
import { ChevronLeft } from "lucide-react";
import { motion } from "framer-motion";

const STATUT_STYLES = {
  brouillon: { bg: "bg-slate-100", text: "text-ink-soft", label: "Brouillon" },
  publiee: { bg: "bg-green/10", text: "text-green-dark", label: "Publiée" },
  archivee: { bg: "bg-red/10", text: "text-red", label: "Archivée" },
};

const CATEGORY_STYLES = {
  scratch: { emoji: "🎨", border: "border-l-orange", bg: "bg-orange/10", text: "text-orange" },
  python: { emoji: "🐍", border: "border-l-sky", bg: "bg-sky/10", text: "text-sky" },
  algorithmes: { emoji: "🧩", border: "border-l-violet", bg: "bg-violet/10", text: "text-violet" },
  robotique: { emoji: "🤖", border: "border-l-green", bg: "bg-green/10", text: "text-green" },
  cybersecurite: { emoji: "🔐", border: "border-l-amber", bg: "bg-amber/10", text: "text-amber" },
  ia: { emoji: "🧠", border: "border-l-pink", bg: "bg-pink/10", text: "text-pink" },
  default: { emoji: "📘", border: "border-l-sky", bg: "bg-sky/10", text: "text-sky" }
};

const LEVEL_STYLES = {
  debutant: "🟢 Débutant",
  intermediaire: "🟡 Intermédiaire",
  avance: "🔴 Avancé"
};

const ALL_CATEGORIES = [
  { value: "all", label: "Toutes", emoji: "🌟" },
  { value: "scratch", label: "Scratch", emoji: "🎨" },
  { value: "python", label: "Python", emoji: "🐍" },
  { value: "algorithmes", label: "Algorithmes", emoji: "🧩" },
  { value: "robotique", label: "Robotique", emoji: "🤖" },
  { value: "cybersecurite", label: "Cybersécurité", emoji: "🔐" },
  { value: "ia", label: "IA", emoji: "🧠" },
];

export default function Courses() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const canCreate = user?.role === "formateur" || user?.role === "admin";
  const isApprenant = user?.role === "apprenant";

  const { data: formations, isLoading } = useFormations();
  const createFormation = useCreateFormation();
  const { data: recommendations, isLoading: isLoadingRecs } = useRecommendations({ enabled: isApprenant });

  const filtered = (formations || []).filter((f) => {
    const matchesSearch = f.titre.toLowerCase().includes(search.toLowerCase()) ||
      (f.description && f.description.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = selectedCategory === "all" || f.categorie === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div>
      <PageHeader
        title="📚 Catalogue de formations"
        subtitle={canCreate ? "Crée et gère tes formations" : "Découvre les formations disponibles"}
        backTo="/dashboard"
        backLabel="Tableau de bord"
        breadcrumbs={[{ label: "Cours" }]}
        actions={
          canCreate ? (
            <button
              onClick={() => setShowModal(true)}
              className="bg-gradient-to-br from-sky to-violet text-white rounded-xl px-5 py-2.5 font-extrabold text-sm shadow-sm hover:shadow-md transition"
            >
              + Nouvelle formation
            </button>
          ) : null
        }
      />

      {/* Barre de recherche et Catégories */}
      <div className="bg-white rounded-2xl p-4 shadow-sm mb-6 space-y-3.5">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍  Rechercher une formation par titre, mot-clé..."
          className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-2.5 text-sm outline-none transition"
        />

        {/* Filtre par catégories (pills avec scroll horizontal mobile) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden" style={{ scrollbarWidth: 'none' }}>
          {ALL_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.value;
            const count = (formations || []).filter((f) => cat.value === "all" || f.categorie === cat.value).length;

            return (
              <button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                className={`
                  flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all duration-150
                  ${isSelected
                    ? "bg-gradient-to-r from-sky to-violet text-white shadow-[0_2px_8px_rgba(59,127,245,0.3)] scale-[1.02]"
                    : "bg-slate-100 hover:bg-slate-200/80 text-ink-soft"
                  }
                `}
              >
                <span>{cat.emoji}</span>
                <span>{cat.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? "bg-white/25 text-white" : "bg-white text-ink-soft"}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {isApprenant && (isLoadingRecs || (recommendations && recommendations.length > 0)) && (
        <div className="mb-10">
          <div className="mb-4">
            <h2 className="font-extrabold text-xl text-ink flex items-center gap-2">
              🎯 Recommandé pour toi
            </h2>
            <p className="text-sm text-ink-soft">Sélectionné par notre IA selon ton parcours</p>
          </div>

          <div 
            className="flex overflow-x-auto gap-4 pb-4 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden" 
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {isLoadingRecs ? (
              [1, 2, 3].map((i) => (
                <div key={i} className="min-w-[280px] max-w-[320px] shrink-0 bg-white rounded-2xl p-5 shadow-sm snap-start animate-pulse">
                  <div className="flex justify-between items-start mb-3">
                    <div className="bg-slate-100 rounded-2xl w-12 h-12"></div>
                    <div className="bg-slate-100 rounded-full w-16 h-6"></div>
                  </div>
                  <div className="h-5 bg-slate-100 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-slate-100 rounded w-1/2 mb-4"></div>
                  <div className="h-3 bg-slate-100 rounded w-full mb-1"></div>
                  <div className="h-3 bg-slate-100 rounded w-4/5 mb-4"></div>
                  <div className="h-9 bg-slate-100 rounded-full w-full"></div>
                </div>
              ))
            ) : (
              recommendations.map((r, i) => {
                const style = CATEGORY_STYLES[r.categorie] || CATEGORY_STYLES.default;
                const levelText = LEVEL_STYLES[r.niveau] || r.niveau;
                
                return (
                  <motion.div
                    key={r.formation_id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    onClick={() => navigate(`/courses/${r.formation_id}`)}
                    className={`min-w-[280px] max-w-[320px] shrink-0 bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition cursor-pointer snap-start border-l-4 ${style.border}`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className={`${style.bg} ${style.text} rounded-2xl w-12 h-12 flex items-center justify-center text-2xl`}>
                        {style.emoji}
                      </div>
                      <span className="bg-violet text-white rounded-full px-2.5 py-1 text-xs font-bold">
                        {Math.round(r.score * 100)}% match
                      </span>
                    </div>
                    <div className="font-extrabold text-ink mb-1">{r.titre}</div>
                    <div className="text-xs font-bold text-ink-soft mb-2">{levelText}</div>
                    <p className="text-sm text-ink-faint line-clamp-2 mb-4">
                      {r.raison}
                    </p>
                    <button className="w-full bg-sky/10 text-sky-dark rounded-full py-2 font-bold text-sm hover:bg-sky/20 transition">
                      Découvrir →
                    </button>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-16 text-ink-faint">Chargement...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-ink-faint">
          <div className="text-4xl mb-3">🔍</div>
          Aucune formation trouvée.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((f) => {
            const statut = STATUT_STYLES[f.statut];
            const catStyle = CATEGORY_STYLES[f.categorie] || CATEGORY_STYLES.default;
            const levelText = LEVEL_STYLES[f.niveau] || f.niveau;

            return (
              <div
                key={f.id}
                onClick={() => navigate(`/courses/${f.id}`)}
                className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <div className={`${catStyle.bg} ${catStyle.text} rounded-2xl w-12 h-12 flex items-center justify-center text-2xl`}>
                      {catStyle.emoji}
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap justify-end">
                      {f.categorie && (
                        <span className="bg-slate-100 text-ink-soft rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider">
                          {f.categorie}
                        </span>
                      )}
                      {canCreate && statut && (
                        <span className={`${statut.bg} ${statut.text} rounded-full px-2.5 py-0.5 text-xs font-bold`}>
                          {statut.label}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="font-extrabold text-ink mb-1">{f.titre}</div>
                  {levelText && (
                    <div className="text-xs font-bold text-ink-soft mb-2">{levelText}</div>
                  )}
                  <p className="text-sm text-ink-soft line-clamp-2 mb-4">
                    {f.description || "Aucune description."}
                  </p>
                </div>
                <button className="w-full bg-sky/10 text-sky-dark rounded-full py-2 font-bold text-sm hover:bg-sky/20 transition">
                  {canCreate ? "Gérer →" : "Découvrir →"}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <NewFormationModal
          onClose={() => setShowModal(false)}
          onCreate={async (data) => {
            const res = await createFormation.mutateAsync(data);
            setShowModal(false);
            navigate(`/courses/${res.data.id}`);
          }}
        />
      )}
    </div>
  );
}

function NewFormationModal({ onClose, onCreate }) {
  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [categorie, setCategorie] = useState("");
const [niveau, setNiveau] = useState("");

const CATEGORIES = [
  { value: "scratch", label: "🎨 Scratch" }, { value: "python", label: "🐍 Python" },
  { value: "algorithmes", label: "🧩 Algorithmes" }, { value: "robotique", label: "🤖 Robotique" },
  { value: "cybersecurite", label: "🔐 Cybersécurité" }, { value: "ia", label: "🧠 IA" },
];
const NIVEAUX = [
  { value: "debutant", label: "Débutant" }, { value: "intermediaire", label: "Intermédiaire" }, { value: "avance", label: "Avancé" },
];

const submit = async (e) => {
  e.preventDefault();
  if (!titre.trim()) return;
  setSubmitting(true);
  await onCreate({ titre, description, categorie: categorie || null, niveau: niveau || null });
  setSubmitting(false);
};

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-5">
          <h2 className="font-extrabold text-lg text-ink">Nouvelle formation</h2>
          <button onClick={onClose} className="text-ink-faint hover:text-ink text-xl">✕</button>
        </div>
        <form onSubmit={submit} className="space-y-3.5">
          <input
            value={titre}
            onChange={(e) => setTitre(e.target.value)}
            placeholder="Titre de la formation"
            className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-2.5 text-sm outline-none"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optionnel)"
            rows={3}
            className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-2.5 text-sm outline-none resize-none"
          />
          <div className="grid grid-cols-2 gap-2.5">
  <select value={categorie} onChange={(e) => setCategorie(e.target.value)}
    className="border-2 border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none">
    <option value="">Catégorie...</option>
    {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
  </select>
  <select value={niveau} onChange={(e) => setNiveau(e.target.value)}
    className="border-2 border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none">
    <option value="">Niveau...</option>
    {NIVEAUX.map((n) => <option key={n.value} value={n.value}>{n.label}</option>)}
  </select>
</div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-gradient-to-br from-sky to-violet text-white rounded-xl py-2.5 font-extrabold text-sm disabled:opacity-50"
          >
            {submitting ? "Création..." : "Créer la formation"}
          </button>
        </form>
      </div>
    </div>
  );
}