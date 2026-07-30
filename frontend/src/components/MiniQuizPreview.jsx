import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useCorrigerQuiz, useSaveQuizResult } from "../hooks/useTuteurIA";

export default function MiniQuizPreview({ questions, onClose, sessionId }) {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [userAnswers, setUserAnswers] = useState([]);
  const [done, setDone] = useState(false);
  const [correction, setCorrection] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const queryClient = useQueryClient();
  const corrigerQuiz = useCorrigerQuiz();
  const saveQuizResult = useSaveQuizResult();
  const q = questions[current];

  // Sauvegarder le résultat + rafraîchir le fil de discussion
  useEffect(() => {
    if (done && correction && sessionId && !saved) {
      setSaved(true);
      saveQuizResult.mutate(
        {
          sessionId,
          data: {
            score: correction.score,
            total: correction.total,
            pourcentage: correction.pourcentage,
            corrections: correction.corrections,
            message: correction.message,
          },
        },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({
              queryKey: ["ia-session-messages", sessionId],
            });
            queryClient.invalidateQueries({ queryKey: ["ia-quiz-results"] });
          },
        }
      );
    }
  }, [done, correction, sessionId, saved, saveQuizResult, queryClient]);

  const valider = () => {
    if (selected === null) return;
    const newAnswers = [...userAnswers, selected];
    setUserAnswers(newAnswers);

    if (current + 1 >= questions.length) {
      setLoading(true);
      corrigerQuiz
        .mutateAsync({ questions, reponses: newAnswers })
        .then((res) => {
          const data = res?.data ?? res;
          setCorrection(data);
          setDone(true);
        })
        .catch(() => {
          const score = newAnswers.filter(
            (a, i) => a === questions[i].reponse_correcte
          ).length;
          setCorrection({
            score,
            total: questions.length,
            pourcentage: Math.round((score / questions.length) * 100),
            corrections: questions.map((qq, i) => ({
              numero: i + 1,
              texte: qq.texte,
              choix: qq.choix,
              reponse_utilisateur: newAnswers[i],
              reponse_correcte: qq.reponse_correcte,
              est_correct: newAnswers[i] === qq.reponse_correcte,
              explication: qq.explication || "",
            })),
            message: "Bravo ! 🎉",
          });
          setDone(true);
        })
        .finally(() => setLoading(false));
    } else {
      setCurrent((c) => c + 1);
      setSelected(null);
    }
  };

  if (done && correction) {
    return (
      <div className="bg-white border-2 border-violet/20 rounded-2xl p-4 max-h-[70vh] overflow-y-auto">
        <div className="text-center mb-4 pb-4 border-b border-violet/10">
          <div className="text-3xl mb-1">
            {correction.pourcentage >= 70
              ? "🎉"
              : correction.pourcentage >= 50
              ? "💪"
              : "🚀"}
          </div>
          <p className="font-extrabold text-lg text-ink">
            {correction.score}/{correction.total}
          </p>
          <p className="text-sm font-bold text-violet">
            {correction.pourcentage}%
          </p>
          <p className="text-xs font-semibold text-ink-soft mt-1">
            {correction.message}
          </p>
          {!sessionId && (
            <p className="text-[10px] text-amber mt-2">
              Ouvre ou crée une conversation pour enregistrer ce quiz dans
              l&apos;historique.
            </p>
          )}
          <button
            onClick={onClose}
            className="mt-3 bg-violet/10 text-violet font-bold text-xs rounded-xl px-5 py-2 hover:bg-violet/20 transition"
          >
            Fermer
          </button>
        </div>

        <div className="space-y-3">
          {(correction.corrections || []).map((c) => (
            <div
              key={c.numero}
              className={
                "rounded-xl p-3.5 border-2 " +
                (c.est_correct
                  ? "border-green/30 bg-green/5"
                  : "border-red/30 bg-red/5")
              }
            >
              <div className="flex items-start gap-2 mb-2">
                <span
                  className={
                    "text-sm font-extrabold " +
                    (c.est_correct ? "text-green-dark" : "text-red")
                  }
                >
                  {c.est_correct ? "✅" : "❌"} Q{c.numero}.
                </span>
                <div className="text-sm font-bold text-ink">{c.texte}</div>
              </div>

              <div className="flex flex-wrap gap-1.5 ml-6">
                {(c.choix || []).map((choix, ci) => {
                  let bg = "bg-slate-100 text-ink-soft";
                  if (ci === c.reponse_correcte)
                    bg = "bg-green/20 text-green-dark";
                  if (ci === c.reponse_utilisateur && !c.est_correct)
                    bg = "bg-red/20 text-red";
                  return (
                    <span
                      key={ci}
                      className={
                        "text-xs rounded-full px-3 py-1 font-semibold " + bg
                      }
                    >
                      {ci === c.reponse_correcte && "✓ "}
                      {ci === c.reponse_utilisateur && !c.est_correct && "✗ "}
                      {choix}
                    </span>
                  );
                })}
              </div>

              {c.explication && (
                <div className="mt-2 ml-6 text-[11px] text-ink-faint italic bg-white/50 rounded-lg px-3 py-1.5 border border-violet/5">
                  💡 {c.explication}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-white border-2 border-violet/20 rounded-2xl p-6 text-center">
        <div className="text-2xl mb-2">⏳</div>
        <p className="font-bold text-sm text-ink">
          Nova corrige tes réponses...
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border-2 border-violet/20 rounded-2xl p-4">
      <div className="text-xs font-bold text-ink-faint mb-2">
        Question {current + 1}/{questions.length}
      </div>
      <div className="font-bold text-sm text-ink mb-3">{q.texte}</div>
      <div className="space-y-1.5">
        {q.choix.map((c, i) => (
          <button
            key={i}
            onClick={() => setSelected(i)}
            className={
              "w-full text-left rounded-lg px-3 py-2 text-xs font-semibold border-2 " +
              (selected === i
                ? "border-violet bg-violet/5"
                : "border-slate-100")
            }
          >
            {c}
          </button>
        ))}
      </div>
      <button
        onClick={valider}
        disabled={selected === null}
        className="w-full mt-3 bg-violet text-white rounded-lg py-2 text-xs font-bold disabled:opacity-40"
      >
        {current + 1 >= questions.length ? "Terminer" : "Suivant"}
      </button>
    </div>
  );
}