import { useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import PageHeader from "../components/PageHeader";
import { useEvaluation, useAddEvaluationQuestion, useSubmitEvaluation } from "../hooks/useEvaluations";

const TYPE_LABELS = { fin_module: "📘 Évaluation de fin de module", finale: "🏁 Évaluation finale du parcours" };

export default function EvaluationDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const formationId = searchParams.get("formation");
  const user = useAuthStore((state) => state.user);
  const { data: evaluation, isLoading, isError, error } = useEvaluation(id);
  const isFormateur = user?.role === "formateur" || user?.role === "admin";

  if (isLoading) return <div className="text-center py-16 text-ink-faint">Chargement...</div>;
  if (isError) {
    return (
      <div className="max-w-lg mx-auto text-center py-16">
        <div className="text-3xl mb-2">🔒</div>
        <p className="text-ink-soft">{error?.response?.data?.detail || "Évaluation non disponible."}</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title={`${TYPE_LABELS[evaluation.type]} · ${evaluation.titre}`}
        subtitle={`Seuil de réussite : ${evaluation.seuil_reussite}%`}
        breadcrumbs={
          formationId
            ? [
                { label: "Cours", link: "/courses" },
                { label: "Formation", link: `/courses/${formationId}` },
                { label: evaluation.titre },
              ]
            : [{ label: "Évaluation" }]
        }
        backTo={formationId ? `/courses/${formationId}` : "/courses"}
        backLabel={formationId ? "Retour à la formation" : "Retour"}
      />

      {isFormateur ? (
        <QuestionsManager evaluation={evaluation} />
      ) : (
        <EvaluationPlayer evaluation={evaluation} formationId={formationId} />
      )}
    </div>
  );
}

function QuestionsManager({ evaluation }) {
  const [showForm, setShowForm] = useState(false);
  const addQuestion = useAddEvaluationQuestion(evaluation.id);

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-extrabold text-ink">Questions ({evaluation.questions.length})</h3>
        <button onClick={() => setShowForm((s) => !s)} className="bg-violet text-white rounded-xl px-4 py-2 text-sm font-bold">
          + Question
        </button>
      </div>

      {evaluation.questions.map((q, i) => (
        <div key={q.id} className="border border-slate-100 rounded-xl p-3.5 mb-2.5">
          <div className="font-bold text-sm text-ink mb-2">{i + 1}. {q.texte}</div>
          <div className="flex flex-wrap gap-2">
            {q.choix.map((c, ci) => (
              <span key={ci} className={`text-xs rounded-full px-3 py-1 font-semibold ${
                ci === q.reponse_correcte ? "bg-green/15 text-green-dark" : "bg-slate-100 text-ink-soft"
              }`}>
                {ci === q.reponse_correcte && "✓ "}{c}
              </span>
            ))}
          </div>
        </div>
      ))}

      {showForm && (
        <QuestionForm
          onSubmit={async (data) => {
            await addQuestion.mutateAsync(data);
            setShowForm(false);
          }}
          onCancel={() => setShowForm(false)}
        />
      )}
    </div>
  );
}

function QuestionForm({ onSubmit, onCancel }) {
  const [texte, setTexte] = useState("");
  const [choix, setChoix] = useState(["", ""]);
  const [correcte, setCorrecte] = useState(0);

  return (
    <div className="bg-slate-50 rounded-xl p-4 mt-3 space-y-3">
      <input value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Texte de la question"
        className="w-full border-2 border-slate-200 rounded-lg px-3 py-2 text-sm outline-none" />
      {choix.map((c, i) => (
        <div key={i} className="flex items-center gap-2">
          <input type="radio" checked={correcte === i} onChange={() => setCorrecte(i)} className="accent-green" />
          <input
            value={c}
            onChange={(e) => { const next = [...choix]; next[i] = e.target.value; setChoix(next); }}
            placeholder={`Choix ${i + 1}`}
            className="flex-1 border-2 border-slate-200 rounded-lg px-3 py-2 text-sm outline-none"
          />
        </div>
      ))}
      <button onClick={() => setChoix([...choix, ""])} className="text-xs font-bold text-violet">+ Ajouter un choix</button>
      <div className="flex gap-2 pt-1">
        <button
          onClick={() => { if (texte.trim() && !choix.some((c) => !c.trim())) onSubmit({ texte, choix, reponse_correcte: correcte }); }}
          className="bg-violet text-white rounded-lg px-4 py-2 text-sm font-bold"
        >
          Ajouter
        </button>
        <button onClick={onCancel} className="text-ink-faint text-sm font-bold">Annuler</button>
      </div>
    </div>
  );
}

function EvaluationPlayer({ evaluation, formationId }) {
  const submitEvaluation = useSubmitEvaluation(evaluation.id, formationId);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [result, setResult] = useState(null);

  const q = evaluation.questions[current];
  const isLast = current === evaluation.questions.length - 1;

  const valider = async () => {
    if (selected === null) return;
    const next = [...answers, selected];
    if (isLast) {
      const res = await submitEvaluation.mutateAsync(next);
      setResult(res.data);
    } else {
      setAnswers(next);
      setSelected(null);
      setCurrent((c) => c + 1);
    }
  };

  if (result) {
    return (
      <div className="bg-white rounded-2xl p-8 shadow-sm text-center">
        <div className="text-6xl mb-3">{result.reussie ? "🎉" : "💪"}</div>
        <div className={`font-black text-4xl ${result.reussie ? "text-green" : "text-orange"}`}>{result.score}%</div>
        <p className="text-ink-soft mt-2">
          {result.reussie
            ? `Réussi ! Le seuil était de ${result.seuil_reussite}%.`
            : `Pas encore validé — il fallait ${result.seuil_reussite}%. Retente !`}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-7 shadow-sm">
      <div className="text-sm font-bold text-ink-soft mb-4">Question {current + 1} / {evaluation.questions.length}</div>
      <h3 className="font-extrabold text-lg text-ink mb-5">{q.texte}</h3>
      <div className="space-y-2.5">
        {q.choix.map((c, i) => (
          <button
            key={i}
            onClick={() => setSelected(i)}
            className={`w-full text-left rounded-xl px-4 py-3 font-semibold text-sm border-2 transition ${
              selected === i ? "border-violet bg-violet/10 text-violet-dark" : "border-slate-100 hover:border-slate-200"
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      <button
        onClick={valider}
        disabled={selected === null || submitEvaluation.isPending}
        className="w-full mt-6 bg-gradient-to-br from-violet to-sky text-white rounded-xl py-3 font-extrabold disabled:opacity-40"
      >
        {isLast ? "Terminer l'évaluation 🏁" : "Question suivante →"}
      </button>
    </div>
  );
}