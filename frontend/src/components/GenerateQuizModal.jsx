import { useState } from "react";
import { useGenerateQuiz } from "../hooks/useTuteurIA";
import { activiteService } from "../services/activiteService";

export default function GenerateQuizModal({ coursId, onClose, onCreated }) {
  const generateQuiz = useGenerateQuiz();
  const [nbQuestions, setNbQuestions] = useState(5);
  const [titre, setTitre] = useState("Quiz généré par Nova");
  const [questions, setQuestions] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const generer = async () => {
    setError(null);
    try {
      const res = await generateQuiz.mutateAsync({ coursId, nbQuestions });
      setQuestions(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Erreur de génération.");
    }
  };

  const removeQuestion = (index) => {
    setQuestions((qs) => qs.filter((_, i) => i !== index));
  };

  const enregistrer = async () => {
    setSaving(true);
    try {
      const activite = await activiteService.create(coursId, { titre, type: "quiz" });
      for (const q of questions) {
        await activiteService.addQuestion(activite.data.id, {
          texte: q.texte, choix: q.choix, reponse_correcte: q.reponse_correcte,
        });
      }
      onCreated?.();
      onClose();
    } catch (err) {
      setError(err.response?.data?.detail || "Erreur lors de l'enregistrement.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl p-6 max-h-[85vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-5">
          <h2 className="font-extrabold text-lg text-ink">🤖 Générer un quiz avec Nova</h2>
          <button onClick={onClose} className="text-ink-faint hover:text-ink text-xl">✕</button>
        </div>

        {!questions ? (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-extrabold text-ink-soft mb-1.5">Nombre de questions</label>
              <input
                type="number" min={1} max={10}
                value={nbQuestions}
                onChange={(e) => setNbQuestions(Number(e.target.value))}
                className="w-24 border-2 border-slate-200 rounded-xl px-3 py-2 text-sm outline-none"
              />
            </div>
            {error && <p className="text-red text-sm">{error}</p>}
            <button
              onClick={generer}
              disabled={generateQuiz.isPending}
              className="w-full bg-gradient-to-br from-violet to-sky text-white rounded-xl py-3 font-extrabold text-sm disabled:opacity-50"
            >
              {generateQuiz.isPending ? "Nova génère les questions... (patiente)" : "Générer →"}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-extrabold text-ink-soft mb-1.5">Titre du quiz</label>
              <input
                value={titre}
                onChange={(e) => setTitre(e.target.value)}
                className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm outline-none"
              />
            </div>

            <p className="text-xs text-ink-faint">
              Relis les questions générées — supprime celles qui ne te conviennent pas avant d'enregistrer.
            </p>

            {questions.map((q, i) => (
              <div key={i} className="border border-slate-100 rounded-xl p-3.5">
                <div className="flex justify-between items-start gap-2 mb-2">
                  <div className="font-bold text-sm text-ink">{i + 1}. {q.texte}</div>
                  <button onClick={() => removeQuestion(i)} className="text-red text-xs font-bold flex-shrink-0">
                    Supprimer
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {q.choix.map((c, ci) => (
                    <span
                      key={ci}
                      className={`text-xs rounded-full px-3 py-1 font-semibold ${
                        ci === q.reponse_correcte ? "bg-green/15 text-green-dark" : "bg-slate-100 text-ink-soft"
                      }`}
                    >
                      {ci === q.reponse_correcte && "✓ "}{c}
                    </span>
                  ))}
                </div>
              </div>
            ))}

            {error && <p className="text-red text-sm">{error}</p>}

            <div className="flex gap-2">
              <button
                onClick={enregistrer}
                disabled={saving || questions.length === 0}
                className="flex-1 bg-green text-white rounded-xl py-2.5 font-extrabold text-sm disabled:opacity-50"
              >
                {saving ? "Enregistrement..." : `Enregistrer le quiz (${questions.length} questions)`}
              </button>
              <button onClick={() => setQuestions(null)} className="text-ink-faint text-sm font-bold px-3">
                Regénérer
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}