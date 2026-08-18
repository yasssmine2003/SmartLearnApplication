import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useApprenantDetail } from "../hooks/useDashboard";
import { useBadgesApprenant } from "../hooks/useBadges";
import PageHeader from "../components/PageHeader";

const TABS = [
  { key: "quiz", label: "📝 Quiz de cours" },
  { key: "evaluations", label: "📘 Évaluations" },
  { key: "nova", label: "🤖 Nova IA" },
  { key: "badges", label: "🏅 Badges" },
];

export default function ApprenantDetail() {
  const { apprenantId } = useParams();
  const navigate = useNavigate();
  const { data: detail, isLoading, error } = useApprenantDetail(apprenantId);
  const [activeTab, setActiveTab] = useState("quiz");

  if (isLoading) {
    return (
      <div className="text-center py-16 text-ink-faint">Chargement du détail...</div>
    );
  }

  if (error) {
    return (
      <div className="max-w-lg mx-auto text-center py-16">
        <div className="text-3xl mb-2">🔒</div>
        <p className="text-ink-soft">
          {error?.response?.data?.detail || "Impossible de charger les données de cet apprenant."}
        </p>
        <button
          onClick={() => navigate("/mes-apprenants")}
          className="mt-4 bg-sky text-white rounded-xl px-5 py-2 font-bold text-sm"
        >
          ← Retour
        </button>
      </div>
    );
  }

  if (!detail) return null;

  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader
        title={`🎓 ${detail.full_name}`}
        subtitle={detail.email}
        backTo="/mes-apprenants"
        backLabel="Mes apprenants"
      />

      {/* Formations suivies */}
      <div className="bg-white rounded-2xl p-4 border border-slate-100 mb-4">
        <h3 className="font-extrabold text-sm text-ink mb-3">📋 Formations suivies</h3>
        {detail.formations.length === 0 ? (
          <p className="text-xs text-ink-faint">Aucune formation suivie chez toi.</p>
        ) : (
          <div className="space-y-2">
            {detail.formations.map((f) => (
              <div key={f.formation_id} className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-2.5">
                <span className="font-semibold text-sm text-ink flex-1 truncate">{f.formation_titre}</span>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-ink-faint">{f.progression_percent}%</span>
                  <span className="text-ink-faint">{f.cours_completes}/{f.total_cours} cours</span>
                  {f.score_moyen_quiz !== null && (
                    <span className={`font-bold ${f.score_moyen_quiz >= 50 ? "text-green-dark" : "text-red"}`}>
                      Quiz: {f.score_moyen_quiz}%
                    </span>
                  )}
                  <span className={f.termine_le ? "text-green-dark" : "text-amber"}>
                    {f.termine_le ? "✅ Terminé" : "En cours"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Onglets */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <div className="flex border-b border-slate-100">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 px-4 py-3 text-xs font-bold transition-colors ${
                activeTab === tab.key
                  ? "text-sky border-b-2 border-sky bg-sky/5"
                  : "text-ink-faint hover:text-ink-soft hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

<div className="p-4 max-h-[600px] overflow-y-auto">
          {activeTab === "quiz" && <QuizTab detail={detail} />}
          {activeTab === "evaluations" && <EvaluationsTab detail={detail} />}
          {activeTab === "nova" && <NovaTab detail={detail} />}
          {activeTab === "badges" && <BadgesTab apprenantId={detail.user_id} />}
        </div>
      </div>
    </div>
  );
}

// ─── Onglet 1 : Quiz de cours (activités) ────────────────────────────

function QuizTab({ detail }) {
  if (!detail.soumissions_activites?.length) {
    return (
      <div className="text-center py-8 text-ink-faint text-sm">
        Aucune soumission d'activité pour le moment.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {detail.soumissions_activites.map((s) => (
        <div key={s.id} className="border border-slate-100 rounded-xl p-3.5">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <h4 className="font-bold text-sm text-ink">{s.activite_titre}</h4>
              <p className="text-[11px] text-ink-faint">
                {s.activite_type.toUpperCase()} · {s.cours_titre}
              </p>
            </div>
            {s.score !== null && (
              <span
                className={`text-xs font-bold rounded-full px-2.5 py-1 flex-shrink-0 ${
                  s.score >= 50 ? "bg-green/10 text-green-dark" : "bg-red/10 text-red"
                }`}
              >
                {s.score}%
              </span>
            )}
          </div>

          {s.correction?.length > 0 && (
            <div className="space-y-1.5 mt-2">
              {s.correction.map((qc, i) => (
                <div key={qc.question_id || i} className="bg-slate-50 rounded-lg px-3 py-2 text-xs">
                  <p className="font-semibold text-ink mb-1">
                    Q{i + 1}. {qc.texte}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(qc.choix || []).map((c, ci) => {
                      let style = "bg-white border border-slate-200 text-ink-soft";
                      if (ci === qc.bonne_reponse) style = "bg-green/10 border-green text-green-dark font-bold";
                      if (ci === qc.votre_reponse && ci !== qc.bonne_reponse)
                        style = "bg-red/10 border-red text-red font-bold";
                      return (
                        <span key={ci} className={`rounded-full px-2.5 py-1 text-[11px] border ${style}`}>
                          {ci === qc.bonne_reponse && "✓ "}
                          {ci === qc.votre_reponse && ci !== qc.bonne_reponse && "✗ "}
                          {c}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {s.feedback && (
            <p className="text-[11px] text-ink-faint mt-2 italic">💬 {s.feedback}</p>
          )}

          <p className="text-[10px] text-ink-faint mt-1.5">
            Soumis le {new Date(s.submitted_at).toLocaleDateString("fr-FR", {
              day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
            })}
          </p>
        </div>
      ))}
    </div>
  );
}

// ─── Onglet 2 : Évaluations (fin de module / finale) ─────────────────

function EvaluationsTab({ detail }) {
  if (!detail.soumissions_evaluations?.length) {
    return (
      <div className="text-center py-8 text-ink-faint text-sm">
        Aucune évaluation soumise pour le moment.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {detail.soumissions_evaluations.map((se) => (
        <div key={se.id} className="border border-slate-100 rounded-xl p-3.5">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <h4 className="font-bold text-sm text-ink">{se.evaluation_titre}</h4>
              <p className="text-[11px] text-ink-faint">
                {se.evaluation_type === "fin_module" ? "📘 Fin de module" : "🏁 Finale"}
              </p>
            </div>
            <span
              className={`text-xs font-bold rounded-full px-2.5 py-1 flex-shrink-0 ${
                se.score >= 50 ? "bg-green/10 text-green-dark" : "bg-red/10 text-red"
              }`}
            >
              {se.score}%
            </span>
          </div>

          {se.questions?.length > 0 && (
            <div className="space-y-1.5 mt-2">
              {se.questions.map((q, i) => (
                <div key={i} className="bg-slate-50 rounded-lg px-3 py-2 text-xs">
                  <p className="font-semibold text-ink mb-1">
                    Q{i + 1}. {q.texte}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(q.choix || []).map((c, ci) => {
                      let style = "bg-white border border-slate-200 text-ink-soft";
                      if (ci === q.reponse_correcte) style = "bg-green/10 border-green text-green-dark font-bold";
                      if (ci === q.votre_reponse && ci !== q.reponse_correcte)
                        style = "bg-red/10 border-red text-red font-bold";
                      return (
                        <span key={ci} className={`rounded-full px-2.5 py-1 text-[11px] border ${style}`}>
                          {ci === q.reponse_correcte && "✓ "}
                          {ci === q.votre_reponse && ci !== q.reponse_correcte && "✗ "}
                          {c}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          <p className="text-[10px] text-ink-faint mt-1.5">
            Soumis le {new Date(se.submitted_at).toLocaleDateString("fr-FR", {
              day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
            })}
          </p>
        </div>
      ))}
    </div>
  );
}

// ─── Onglet 3 : Nova IA (quiz ad hoc + chats) ────────────────────────

function NovaTab({ detail }) {
  const hasQuiz = detail.quiz_ia_resultats?.length > 0;
  const hasChats = detail.sessions_ia?.length > 0;

  if (!hasQuiz && !hasChats) {
    return (
      <div className="text-center py-8 text-ink-faint text-sm">
        Aucun échange avec Nova pour le moment.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Quiz IA ad hoc */}
      {hasQuiz && (
        <div>
          <h4 className="font-extrabold text-sm text-violet mb-2">📊 Quiz IA ad hoc</h4>
          <div className="space-y-2">
            {detail.quiz_ia_resultats.map((qr) => (
              <div key={qr.id} className="border border-slate-100 rounded-xl p-3">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="text-xs text-ink-faint">
                    {qr.session_titre || "Session"} · {new Date(qr.created_at).toLocaleDateString("fr-FR")}
                  </div>
                  <span
                    className={`text-xs font-bold rounded-full px-2.5 py-0.5 ${
                      qr.pourcentage >= 70
                        ? "bg-green/10 text-green-dark"
                        : qr.pourcentage >= 50
                        ? "bg-amber/10 text-amber"
                        : "bg-red/10 text-red"
                    }`}
                  >
                    {qr.score}/{qr.total} ({qr.pourcentage}%)
                  </span>
                </div>
                {qr.message && <p className="text-[11px] text-ink-faint italic">{qr.message}</p>}
                {qr.corrections?.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {qr.corrections.map((c, i) => (
                      <div key={i} className="flex items-center gap-2 text-[11px]">
                        <span>{c.est_correct ? "✅" : "❌"}</span>
                        <span className="text-ink font-medium">{c.texte || `Question ${i + 1}`}</span>
                        {!c.est_correct && (
                          <span className="text-red ml-auto">
                            Ta réponse : {c.choix?.[c.reponse_utilisateur] ?? "—"}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sessions de chat Nova */}
      {hasChats && (
        <div>
          <h4 className="font-extrabold text-sm text-violet mb-2">💬 Conversations avec Nova</h4>
          <div className="space-y-3">
            {detail.sessions_ia.map((sess) => (
              <div key={sess.id} className="border border-slate-100 rounded-xl overflow-hidden">
                <div className="bg-gradient-to-r from-violet/5 to-sky/5 px-3.5 py-2.5 border-b border-slate-100">
                  <div className="font-bold text-sm text-ink truncate">{sess.titre || "Nouvelle discussion"}</div>
                  <div className="text-[10px] text-ink-faint">
                    {new Date(sess.created_at).toLocaleDateString("fr-FR", {
                      day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
                    })}
                    · {sess.messages.length} message{sess.messages.length > 1 ? "s" : ""}
                  </div>
                </div>
                <div className="max-h-[300px] overflow-y-auto">
                  {sess.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`px-3.5 py-2.5 border-b border-slate-50 last:border-0 ${
                        m.role === "user" ? "bg-white" : "bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="text-[10px] font-bold text-ink-faint">
                          {m.role === "user" ? "🧑 Élève" : "🤖 Nova"}
                        </span>
                        <span className="text-[9px] text-ink-faint">
                          {new Date(m.created_at).toLocaleTimeString("fr-FR", {
                            hour: "2-digit", minute: "2-digit",
                          })}
                        </span>
                      </div>
<p className="text-xs text-ink whitespace-pre-wrap break-words">{m.contenu}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Onglet 4 : Badges ───────────────────────────────────────────────

function BadgesTab({ apprenantId }) {
  const { data, isLoading, isError } = useBadgesApprenant(apprenantId);

  if (isLoading) {
    return <div className="text-center py-8 text-ink-faint text-sm">Chargement des badges...</div>;
  }

  if (isError || !data) {
    return (
      <div className="text-center py-8 text-ink-faint text-sm">
        Impossible de charger les badges de cet apprenant.
      </div>
    );
  }

  const obtained = data.badges.filter((b) => b.obtenu);

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-br from-violet to-purple rounded-2xl p-4 text-white">
        <div className="text-2xl font-black">
          {data.total_obtenus} / {data.badges.length} badges
        </div>
        <div className="opacity-90 text-sm">débloqués par cet apprenant</div>
      </div>

      {obtained.length === 0 ? (
        <div className="text-center py-8 text-ink-faint text-sm">
          Cet apprenant n'a pas encore gagné de badge.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {obtained.map((item) => (
            <div key={item.badge.code} className="bg-slate-50 rounded-xl p-3.5 text-center border border-slate-100">
              <div className="text-3xl mb-1.5">{item.badge.emoji}</div>
              <div className="font-bold text-ink text-sm">{item.badge.nom}</div>
              <div className="text-[11px] text-ink-faint mt-1">{item.badge.description}</div>
              {item.obtenu_le && (
                <div className="text-[10px] text-ink-faint mt-1.5">
                  🗓 {new Date(item.obtenu_le).toLocaleDateString("fr-FR")}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
