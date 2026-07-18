import { useState } from "react";
import { useParams } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import {
  useActivite, useSoumissions, useAddQuestion, useSubmitActivite, useCorrectSoumission,
} from "../hooks/useActivites";

const TYPE_LABELS = { quiz: "🧩 Quiz", exercice: "💻 Exercice de code", projet: "🚀 Projet", examen: "📝 Examen" };

export default function ActiviteDetail() {
  const { id } = useParams();
  const user = useAuthStore((state) => state.user);
  const { data: activite, isLoading } = useActivite(id);
  const isFormateur = user?.role === "formateur" || user?.role === "admin";

  if (isLoading) return <div className="text-center py-16 text-ink-faint">Chargement...</div>;
  if (!activite) return <div className="text-center py-16 text-ink-faint">Activité introuvable.</div>;

  return (
    <div className="max-w-2xl">
      <div className="bg-white rounded-2xl p-6 shadow-sm mb-5">
        <span className="bg-violet/10 text-violet-dark rounded-full px-3 py-1 text-xs font-bold">
          {TYPE_LABELS[activite.type]}
        </span>
        <h2 className="font-extrabold text-xl text-ink mt-2">{activite.titre}</h2>
        {activite.consigne && <p className="text-ink-soft text-sm mt-1">{activite.consigne}</p>}
      </div>

      {isFormateur ? (
        <FormateurView activite={activite} />
      ) : activite.type === "quiz" ? (
        <QuizPlayer activite={activite} />
      ) : (
        <ExerciceSubmit activite={activite} />
      )}
    </div>
  );
}

// ─── Vue formateur : gestion des questions (quiz) + corrections (exercice/projet/examen) ───
function FormateurView({ activite }) {
  const [showAddQuestion, setShowAddQuestion] = useState(false);
  const addQuestion = useAddQuestion(activite.id);
  const { data: soumissions } = useSoumissions(activite.id);
  const correctSoumission = useCorrectSoumission(activite.id);

  return (
    <div className="space-y-4">
      {activite.type === "quiz" && (
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-extrabold text-ink">Questions ({activite.questions.length})</h3>
            <button
              onClick={() => setShowAddQuestion((s) => !s)}
              className="bg-violet text-white rounded-xl px-4 py-2 text-sm font-bold"
            >
              + Question
            </button>
          </div>

          {activite.questions.length === 0 && !showAddQuestion && (
            <p className="text-ink-faint text-sm mb-3">
              Aucune question pour l'instant. Ajoute au moins une question pour que les apprenants puissent passer ce quiz.
            </p>
          )}

          {activite.questions.map((q, i) => (
            <div key={q.id} className="border border-slate-100 rounded-xl p-3.5 mb-2.5">
              <div className="font-bold text-sm text-ink mb-2">{i + 1}. {q.texte}</div>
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

          {showAddQuestion && (
            <QuestionForm
              onSubmit={async (data) => {
                await addQuestion.mutateAsync(data);
                setShowAddQuestion(false);
              }}
              onCancel={() => setShowAddQuestion(false)}
            />
          )}
        </div>
      )}

      <div className="bg-white rounded-2xl p-5 shadow-sm">
        <h3 className="font-extrabold text-ink mb-4">
          Soumissions ({soumissions?.length ?? 0})
        </h3>
        {!soumissions?.length ? (
          <p className="text-ink-faint text-sm">Aucune soumission pour le moment.</p>
        ) : (
          <div className="space-y-3">
            {soumissions.map((s) => (
              <SoumissionRow
                key={s.id}
                soumission={s}
                activiteType={activite.type}
                onCorrect={(payload) => correctSoumission.mutate({ soumissionId: s.id, payload })}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function QuestionForm({ onSubmit, onCancel }) {
  const [texte, setTexte] = useState("");
  const [choix, setChoix] = useState(["", ""]);
  const [correcte, setCorrecte] = useState(0);

  return (
    <div className="bg-slate-50 rounded-xl p-4 mt-3 space-y-3">
      <input
        value={texte}
        onChange={(e) => setTexte(e.target.value)}
        placeholder="Texte de la question"
        className="w-full border-2 border-slate-200 focus:border-violet rounded-lg px-3 py-2 text-sm outline-none"
      />
      {choix.map((c, i) => (
        <div key={i} className="flex items-center gap-2">
          <input
            type="radio"
            checked={correcte === i}
            onChange={() => setCorrecte(i)}
            className="accent-green"
          />
          <input
            value={c}
            onChange={(e) => {
              const next = [...choix];
              next[i] = e.target.value;
              setChoix(next);
            }}
            placeholder={`Choix ${i + 1}`}
            className="flex-1 border-2 border-slate-200 focus:border-violet rounded-lg px-3 py-2 text-sm outline-none"
          />
        </div>
      ))}
      <button onClick={() => setChoix([...choix, ""])} className="text-xs font-bold text-violet">
        + Ajouter un choix
      </button>
      <div className="flex gap-2 pt-1">
        <button
          onClick={() => {
            if (!texte.trim() || choix.some((c) => !c.trim())) return;
            onSubmit({ texte, choix, reponse_correcte: correcte });
          }}
          className="bg-violet text-white rounded-lg px-4 py-2 text-sm font-bold"
        >
          Ajouter la question
        </button>
        <button onClick={onCancel} className="text-ink-faint text-sm font-bold">Annuler</button>
      </div>
    </div>
  );
}

function SoumissionRow({ soumission, activiteType, onCorrect }) {
  const [score, setScore] = useState(soumission.score ?? "");
  const [feedback, setFeedback] = useState(soumission.feedback ?? "");
  const needsManualCorrection = activiteType !== "quiz" && soumission.score === null;

  return (
    <div className="border border-slate-100 rounded-xl p-3.5">
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs text-ink-faint">
          {new Date(soumission.submitted_at).toLocaleString("fr-FR")}
        </span>
        {soumission.score !== null && (
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${
            soumission.score >= 50 ? "bg-green/15 text-green-dark" : "bg-red/10 text-red"
          }`}>
            {soumission.score}%
          </span>
        )}
      </div>
      {soumission.contenu_texte && (
        <pre className="text-sm text-ink bg-slate-900 text-slate-100 rounded-lg p-3 mb-2 whitespace-pre-wrap font-mono overflow-x-auto">
          {soumission.contenu_texte}
        </pre>
      )}
      {needsManualCorrection && (
        <div className="flex gap-2 items-center mt-2">
          <input
            type="number"
            value={score}
            onChange={(e) => setScore(e.target.value)}
            placeholder="Note /100"
            className="w-24 border-2 border-slate-200 rounded-lg px-2 py-1.5 text-sm outline-none"
          />
          <input
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Commentaire (optionnel)"
            className="flex-1 border-2 border-slate-200 rounded-lg px-2 py-1.5 text-sm outline-none"
          />
          <button
            onClick={() => onCorrect({ score: Number(score), feedback })}
            className="bg-green text-white rounded-lg px-3 py-1.5 text-xs font-bold"
          >
            Valider
          </button>
        </div>
      )}
      {soumission.feedback && !needsManualCorrection && (
        <p className="text-xs text-ink-soft italic mt-1">💬 {soumission.feedback}</p>
      )}
    </div>
  );
}

// ─── Vue apprenant : passage du quiz avec correction instantanée ───
function QuizPlayer({ activite }) {
  const submitActivite = useSubmitActivite(activite.id);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [result, setResult] = useState(null);

  const question = activite.questions[current];
  const isLast = current === activite.questions.length - 1;

  const validate = async () => {
    if (selected === null) return;
    const nextAnswers = [...answers, selected];
    if (isLast) {
      const res = await submitActivite.mutateAsync({ reponses: nextAnswers });
      setResult(res.data);
    } else {
      setAnswers(nextAnswers);
      setSelected(null);
      setCurrent((c) => c + 1);
    }
  };

  // ─── Écran de résultat avec correction détaillée, question par question ───
  if (result) {
    const success = result.score >= 50;
    return (
      <div className="space-y-4">
        <div className="bg-white rounded-2xl p-8 shadow-sm text-center">
          <div className="text-6xl mb-3">{success ? "🎉" : "💪"}</div>
          <div className={`font-black text-4xl ${success ? "text-green" : "text-orange"}`}>
            {result.score}%
          </div>
          <p className="text-ink-soft mt-2">
            {success ? "Bravo, excellent travail !" : "Continue à t'entraîner, tu vas y arriver !"}
          </p>
        </div>

        {result.correction && (
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h3 className="font-extrabold text-ink mb-4">📋 Correction détaillée</h3>
            <div className="space-y-3">
              {result.correction.map((q, i) => (
                <div
                  key={q.question_id}
                  className={`rounded-xl p-4 border-2 ${
                    q.is_correct ? "border-green/30 bg-green/5" : "border-red/30 bg-red/5"
                  }`}
                >
                  <div className="font-bold text-sm text-ink mb-2.5 flex items-center gap-2">
                    <span>{q.is_correct ? "✅" : "❌"}</span>
                    {i + 1}. {q.texte}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {q.choix.map((c, ci) => {
                      const isBonneReponse = ci === q.bonne_reponse;
                      const isVotreReponse = ci === q.votre_reponse;
                      return (
                        <span
                          key={ci}
                          className={`text-xs rounded-full px-3 py-1 font-semibold ${
                            isBonneReponse
                              ? "bg-green text-white"
                              : isVotreReponse
                              ? "bg-red/15 text-red"
                              : "bg-slate-100 text-ink-soft"
                          }`}
                        >
                          {isBonneReponse && "✓ "}
                          {isVotreReponse && !isBonneReponse && "✗ "}
                          {c}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-7 shadow-sm">
      <div className="flex justify-between items-center mb-5">
        <span className="text-sm font-bold text-ink-soft">
          Question {current + 1} / {activite.questions.length}
        </span>
        <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-sky to-violet rounded-full transition-all"
            style={{ width: `${((current + 1) / activite.questions.length) * 100}%` }}
          />
        </div>
      </div>

      <h3 className="font-extrabold text-lg text-ink mb-5">{question.texte}</h3>

      <div className="space-y-2.5">
        {question.choix.map((c, i) => (
          <button
            key={i}
            onClick={() => setSelected(i)}
            className={`w-full text-left rounded-xl px-4 py-3 font-semibold text-sm border-2 transition ${
              selected === i
                ? "border-sky bg-sky/10 text-sky-dark"
                : "border-slate-100 hover:border-slate-200"
            }`}
          >
            <span className="inline-flex w-6 h-6 rounded-full bg-slate-100 items-center justify-center text-xs font-bold mr-2">
              {String.fromCharCode(65 + i)}
            </span>
            {c}
          </button>
        ))}
      </div>

      <button
        onClick={validate}
        disabled={selected === null || submitActivite.isPending}
        className="w-full mt-6 bg-gradient-to-br from-sky to-violet text-white rounded-xl py-3 font-extrabold disabled:opacity-40"
      >
        {submitActivite.isPending ? "Correction..." : isLast ? "Terminer le quiz 🏁" : "Question suivante →"}
      </button>
    </div>
  );
}

// ─── Vue apprenant : soumission exercice de code / projet / examen ───
function ExerciceSubmit({ activite }) {
  const submitActivite = useSubmitActivite(activite.id);
  const { data: soumissions } = useSoumissions(activite.id);
  const [contenu, setContenu] = useState("");
  const [sent, setSent] = useState(false);

  const isCode = activite.type === "exercice";
  const derniere = soumissions?.[0];

  return (
    <div className="bg-white rounded-2xl p-7 shadow-sm">
      {derniere && (
        <div className="bg-slate-50 rounded-xl p-4 mb-5">
          <div className="text-xs font-bold text-ink-soft mb-1">Dernière soumission</div>
          <pre className="text-sm text-slate-100 bg-slate-900 rounded-lg p-3 whitespace-pre-wrap font-mono overflow-x-auto">
            {derniere.contenu_texte}
          </pre>
          {derniere.score !== null ? (
            <span className="inline-block mt-2 bg-green/15 text-green-dark rounded-full px-3 py-1 text-xs font-bold">
              Note : {derniere.score}%
            </span>
          ) : (
            <span className="inline-block mt-2 bg-amber/15 text-amber rounded-full px-3 py-1 text-xs font-bold">
              En attente de correction
            </span>
          )}
          {derniere.feedback && <p className="text-xs text-ink-soft italic mt-2">💬 {derniere.feedback}</p>}
        </div>
      )}

      {!sent ? (
        <>
          <label className="block text-sm font-bold text-ink mb-2">
            {isCode ? "Ton code" : "Ta réponse (texte ou lien vers ton travail)"}
          </label>
          <textarea
            value={contenu}
            onChange={(e) => setContenu(e.target.value)}
            rows={8}
            spellCheck={false}
            placeholder={isCode ? "# Écris ton code Python ici...\n" : "Écris ta réponse ici, ou colle un lien vers ton projet..."}
            className={`w-full rounded-xl px-4 py-3 text-sm outline-none resize-none ${
              isCode
                ? "bg-slate-900 text-slate-100 font-mono border-2 border-slate-800 focus:border-sky"
                : "border-2 border-slate-200 focus:border-sky"
            }`}
          />
          <button
            onClick={async () => {
              if (!contenu.trim()) return;
              await submitActivite.mutateAsync({ contenu_texte: contenu });
              setSent(true);
            }}
            disabled={submitActivite.isPending}
            className="w-full mt-4 bg-gradient-to-br from-sky to-violet text-white rounded-xl py-3 font-extrabold disabled:opacity-40"
          >
            {submitActivite.isPending ? "Envoi..." : "Soumettre →"}
          </button>
        </>
      ) : (
        <p className="text-center text-green-dark font-bold py-4">
          ✅ Soumis avec succès ! Ton formateur va corriger ton travail bientôt.
        </p>
      )}
    </div>
  );
}