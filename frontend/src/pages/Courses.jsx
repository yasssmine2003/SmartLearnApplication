import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFormations, useCreateFormation } from "../hooks/useFormations";
import { useAuthStore } from "../store/authStore";
import PageHeader from "../components/PageHeader";
import { ChevronLeft } from "lucide-react";

const STATUT_STYLES = {
  brouillon: { bg: "bg-slate-100", text: "text-ink-soft", label: "Brouillon" },
  publiee: { bg: "bg-green/10", text: "text-green-dark", label: "Publiée" },
  archivee: { bg: "bg-red/10", text: "text-red", label: "Archivée" },
};

export default function Courses() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const canCreate = user?.role === "formateur" || user?.role === "admin";

  const { data: formations, isLoading } = useFormations();
  const createFormation = useCreateFormation();

  const filtered = (formations || []).filter((f) =>
    f.titre.toLowerCase().includes(search.toLowerCase())
  );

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
              className="bg-gradient-to-br from-sky to-violet text-white rounded-xl px-5 py-2.5 font-extrabold text-sm shadow-sm"
            >
              + Nouvelle formation
            </button>
          ) : null
        }
      />

      <div className="bg-white rounded-2xl p-4 shadow-sm mb-6">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍  Rechercher une formation..."
          className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-2.5 text-sm outline-none"
        />
      </div>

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
            return (
              <div
                key={f.id}
                onClick={() => navigate(`/courses/${f.id}`)}
                className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition cursor-pointer"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="bg-sky/10 rounded-2xl w-12 h-12 flex items-center justify-center text-2xl">📘</div>
                  {canCreate && (
                    <span className={`${statut.bg} ${statut.text} rounded-full px-3 py-1 text-xs font-bold`}>
                      {statut.label}
                    </span>
                  )}
                </div>
                <div className="font-extrabold text-ink mb-1.5">{f.titre}</div>
                <p className="text-sm text-ink-soft line-clamp-2 mb-4">
                  {f.description || "Aucune description."}
                </p>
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