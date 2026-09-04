import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { activiteService } from "../services/activiteService";

const TYPES = [
  {
    value: "quiz",
    emoji: "🧩",
    label: "Quiz (QCM)",
    desc: "Questions à choix multiples, correction automatique instantanée.",
    color: "violet",
  },
  {
    value: "exercice",
    emoji: "💻",
    label: "Exercice de code",
    desc: "L'apprenant écrit du code ou du texte libre, tu corriges ensuite.",
    color: "sky",
  },
  {
    value: "projet",
    emoji: "🚀",
    label: "Projet",
    desc: "Un travail plus long, avec dépôt de lien ou de fichier.",
    color: "orange",
  },
  {
    value: "examen",
    emoji: "📝",
    label: "Examen",
    desc: "Évaluation notée, correction manuelle par le formateur.",
    color: "red",
  },
];

export default function ActiviteFormModal({ coursId, onClose, onCreated }) {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1 = choix du type, 2 = titre/consigne
  const [type, setType] = useState(null);
  const [titre, setTitre] = useState("");
  const [consigne, setConsigne] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const selected = TYPES.find((t) => t.value === type);

  const submit = async (e) => {
    e.preventDefault();
    if (!titre.trim()) return;
    setSubmitting(true);
    try {
      const res = await activiteService.create(coursId, { titre, type, consigne });
      onCreated?.();
      onClose();
      // On amène directement le formateur sur la page de l'activité :
      // pour un quiz, c'est là qu'il ajoute ses questions.
      navigate(`/activites/${res.data.id}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">
        <div className="flex justify-between items-center mb-5">
          <h2 className="font-extrabold text-lg text-ink">
            {step === 1 ? "Nouvelle activité" : `${selected.emoji} ${selected.label}`}
          </h2>
          <button onClick={onClose} className="text-ink-faint hover:text-ink text-xl">✕</button>
        </div>

        {step === 1 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TYPES.map((t) => (
              <button
                key={t.value}
                onClick={() => { setType(t.value); setStep(2); }}
                className={`text-left rounded-2xl p-4 border-2 border-slate-100 hover:border-${t.color} hover:bg-${t.color}/5 transition`}
              >
                <div className="text-2xl mb-2">{t.emoji}</div>
                <div className="font-extrabold text-sm text-ink mb-1">{t.label}</div>
                <div className="text-xs text-ink-soft leading-snug">{t.desc}</div>
              </button>
            ))}
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3.5">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-xs font-bold text-ink-faint mb-1"
            >
              ← Changer de type
            </button>
            <div>
              <label className="block text-xs font-extrabold text-ink-soft mb-1.5">Titre</label>
              <input
                value={titre}
                onChange={(e) => setTitre(e.target.value)}
                placeholder={
                  type === "quiz" ? "Ex : Quiz sur les boucles for" : "Ex : Écris une fonction qui..."
                }
                autoFocus
                className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-ink-soft mb-1.5">
                Consigne {type === "quiz" ? "(optionnel)" : ""}
              </label>
              <textarea
                value={consigne}
                onChange={(e) => setConsigne(e.target.value)}
                rows={3}
                placeholder="Explique ce que l'apprenant doit faire..."
                className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-2.5 text-sm outline-none resize-none"
              />
            </div>

            {type === "quiz" && (
              <div className="bg-violet/5 border border-violet/20 rounded-xl p-3 text-xs text-violet-dark">
                💡 Après la création, tu seras redirigé vers l'activité pour ajouter tes questions à choix multiples.
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !titre.trim()}
              className="w-full bg-gradient-to-br from-sky to-violet text-white rounded-xl py-2.5 font-extrabold text-sm disabled:opacity-50"
            >
              {submitting ? "Création..." : "Créer l'activité →"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
