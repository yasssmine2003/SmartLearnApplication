import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";

import {
  useFormationDetail, usePublishFormation, useArchiveFormation,
  useAddModule, useAddCours, useAddChapitre,
} from "../hooks/useFormations";
import PageHeader from "../components/PageHeader";
import { useProgression, useEnroll, useCompleteCours } from "../hooks/useProgression";
import { useEligibiliteCertificat, useDownloadCertificat } from "../hooks/useCertificat";
import { useTuteurStatus, useActiverTuteur, useResumeCours } from "../hooks/useTuteurIA";
import { useEvaluationsFormation, useCreateEvaluation } from "../hooks/useEvaluations";
import { useAuthStore } from "../store/authStore";
import ActiviteFormModal from "../components/ActiviteFormModal";
import RessourceUploadModal from "../components/RessourceUploadModal";
import RessourceCard from "../components/RessourceCard";
import GenerateQuizModal from "../components/GenerateQuizModal";

const STATUT_STYLES = {
  brouillon: { bg: "bg-slate-100", text: "text-ink-soft", label: "Brouillon" },
  publiee: { bg: "bg-green/10", text: "text-green-dark", label: "Publiée" },
  archivee: { bg: "bg-red/10", text: "text-red", label: "Archivée" },
};

const ACTIVITE_ICONS = { quiz: "🧩", exercice: "💻", projet: "🚀", examen: "📝" };

export default function FormationDetail() {
  const { id } = useParams();
  const user = useAuthStore((state) => state.user);

  // ── TOUS les hooks ici, en haut, sans exception (Rules of Hooks) ──
  const { data: formation, isLoading } = useFormationDetail(id);
  const publishFormation = usePublishFormation(id);
  const archiveFormation = useArchiveFormation(id);
  const addModule = useAddModule(id);
  const addCours = useAddCours(id);
  const addChapitreHook = useAddChapitre(id);

  const { data: evaluations } = useEvaluationsFormation(id);
  const createEvaluation = useCreateEvaluation(id); // utilisé indirectement via CreateEvaluationModal

  const isApprenant = user?.role === "apprenant";
  const { data: progression, isLoading: progressionLoading } = useProgression(isApprenant ? id : null);
  const enroll = useEnroll(id);
  const completeCours = useCompleteCours(id);
  const { data: eligibilite } = useEligibiliteCertificat(isApprenant ? id : null);
  const downloadCertificat = useDownloadCertificat(formation?.titre);

  // Valeur temporaire pour respecter les Rules of Hooks (formation pas encore garantie chargée
  // à ce stade) — canEdit "vrai" (avec vérification du propriétaire) est recalculé plus bas.
  const canEditPreview = user?.role === "admin" || user?.role === "formateur";
  const { data: tuteurStatut } = useTuteurStatus(canEditPreview ? id : null);
  const activerTuteur = useActiverTuteur(id);
  const resumeCours = useResumeCours();

  const [newModuleTitre, setNewModuleTitre] = useState("");
  const [chapitreForm, setChapitreForm] = useState(null); // moduleId en cours d'ajout de chapitre
  const [coursForm, setCoursForm] = useState(null); // chapitreId en cours d'ajout de cours
  const [activiteModalCoursId, setActiviteModalCoursId] = useState(null);
  const [ressourceModalCoursId, setRessourceModalCoursId] = useState(null);
  const [generateQuizCoursId, setGenerateQuizCoursId] = useState(null);
  const [showCreateEvalModuleId, setShowCreateEvalModuleId] = useState(null); // module_id ou "finale"
  const [resumeAffiche, setResumeAffiche] = useState({}); // { [coursId]: texte }

  // ── Early returns SEULEMENT après tous les hooks ──
  if (isLoading) return <div className="text-center py-16 text-ink-faint">Chargement...</div>;
  if (!formation) return <div className="text-center py-16 text-ink-faint">Formation introuvable.</div>;

  // ── Valeurs dérivées (pas des hooks) ──
  const canEdit =
    user?.role === "admin" || (user?.role === "formateur" && formation?.formateur_id === user.id);
  const statut = STATUT_STYLES[formation.statut];

  const submitModule = async (e) => {
    e.preventDefault();
    if (!newModuleTitre.trim()) return;
    await addModule.mutateAsync({ titre: newModuleTitre, ordre: formation.modules.length });
    setNewModuleTitre("");
  };

  const afficherResume = async (coursId) => {
    const res = await resumeCours.mutateAsync(coursId);
    setResumeAffiche((prev) => ({ ...prev, [coursId]: res.data.resume }));
  };

  return (
    <div className="max-w-4xl">
      <PageHeader
        title={formation.titre}
        subtitle={formation.description}
        breadcrumbs={[
          { label: "Cours", link: "/courses" },
          { label: formation.titre },
        ]}
        backTo="/courses"
        backLabel="Catalogue"
      />
      {/* ─── Bandeau statut / actions / tuteur IA ─── */}
      <div className="bg-white rounded-2xl p-6 shadow-sm mb-5">
        <div className="flex justify-between items-start flex-wrap gap-3">
          <span className={`${statut.bg} ${statut.text} rounded-full px-3 py-1 text-xs font-bold`}>
            {statut.label}
          </span>
          {canEdit && (
            <div className="flex gap-2">
              {formation.statut === "brouillon" && (
                <button
                  onClick={() => publishFormation.mutate()}
                  className="bg-green text-white rounded-xl px-4 py-2 font-bold text-sm"
                >
                  Publier
                </button>
              )}
              {formation.statut === "publiee" && (
                <button
                  onClick={() => archiveFormation.mutate()}
                  className="bg-red/10 text-red rounded-xl px-4 py-2 font-bold text-sm"
                >
                  Archiver
                </button>
              )}
            </div>
          )}
        </div>

        {/* Activation du tuteur IA — formateur uniquement */}
        {canEdit && (
          <div className="mt-3 pt-3 border-t border-slate-100">
            {tuteurStatut?.pret ? (
              <span className="bg-green/10 text-green-dark rounded-full px-3 py-1.5 text-xs font-bold">
                🤖 Tuteur IA activé
              </span>
            ) : (
              <button
                onClick={() => activerTuteur.mutate()}
                disabled={activerTuteur.isPending}
                className="bg-violet/10 text-violet rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-50"
              >
                {activerTuteur.isPending ? "Activation en cours (peut prendre un moment)..." : "🤖 Activer le tuteur IA"}
              </button>
            )}
            {activerTuteur.isSuccess && (
              <p className="text-xs text-green-dark mt-2">
                ✅ {activerTuteur.data.data.nb_pdf_traites} PDF traité(s), {activerTuteur.data.data.nb_chunks} passages indexés.
              </p>
            )}
            {activerTuteur.isError && (
              <p className="text-xs text-red mt-2">
                {activerTuteur.error?.response?.data?.detail || "Erreur lors de l'activation."}
              </p>
            )}
          </div>
        )}
      </div>

      {/* ─── Bloc progression / inscription / certificat (apprenant uniquement) ─── */}
      {isApprenant && (
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-5">
          {progressionLoading ? (
            <div className="text-ink-faint text-sm">Chargement de ta progression...</div>
          ) : !progression?.is_enrolled ? (
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <div className="font-extrabold text-ink">Pas encore inscrit à cette formation</div>
                <p className="text-ink-soft text-sm mt-1">Inscris-toi pour commencer à suivre les cours.</p>
              </div>
              <button
                onClick={() => enroll.mutate()}
                disabled={enroll.isPending}
                className="bg-gradient-to-br from-sky to-violet text-white rounded-xl px-6 py-2.5 font-extrabold text-sm disabled:opacity-50"
              >
                {enroll.isPending ? "Inscription..." : "S'inscrire →"}
              </button>
              {enroll.isError && (
                <p className="w-full text-red text-sm">
                  {enroll.error?.response?.data?.detail || "Impossible de s'inscrire."}
                </p>
              )}
            </div>
          ) : (
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="font-extrabold text-sm text-ink">Ta progression</span>
                <span className="font-black text-sky">{progression.progression_percent}%</span>
              </div>
              <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky to-violet rounded-full transition-all"
                  style={{ width: `${progression.progression_percent}%` }}
                />
              </div>

              <Link
                to={`/courses/${id}/player`}
                className="mt-4 w-full bg-gradient-to-br from-sky to-violet text-white rounded-xl py-2.5 font-extrabold text-sm flex items-center justify-center gap-2"
              >
                🎬 Ouvrir le lecteur de cours
              </Link>

              {progression.progression_percent >= 100 && (
                <>
                  <p className="text-green-dark text-sm font-bold mt-3">🎉 Formation terminée, bravo !</p>

                  <div className="mt-4 pt-4 border-t border-slate-100">
                    {eligibilite?.eligible ? (
                      <button
                        onClick={() => downloadCertificat.mutate(id)}
                        disabled={downloadCertificat.isPending}
                        className="w-full bg-gradient-to-br from-amber to-orange text-white rounded-xl py-3 font-extrabold disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        🏆 {downloadCertificat.isPending ? "Génération..." : "Télécharger mon certificat"}
                      </button>
                    ) : (
                      <div className="bg-amber/10 border border-amber/25 rounded-xl p-3 text-sm text-ink-soft">
                        <p className="font-bold text-amber mb-1">🔒 Certificat pas encore disponible</p>
                        <p>{eligibilite?.raison}</p>
                        {eligibilite?.score_moyen_quiz !== null && eligibilite?.score_moyen_quiz !== undefined && (
                          <p className="mt-1">
                            Ton score moyen actuel aux quiz : {eligibilite.score_moyen_quiz.toFixed(0)}%
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* ─── Arbre modules → chapitres → cours → ressources / activités ─── */}
      <div className="space-y-4">
        {formation.modules.map((module, mIndex) => (
          <div key={module.id} className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="bg-violet/5 px-5 py-3.5 border-b border-violet/10">
              <div className="font-extrabold text-ink flex items-center gap-2">
                <span className="bg-violet text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">
                  {mIndex + 1}
                </span>
                {module.titre}
              </div>
            </div>

            <div className="p-4 space-y-4">
              {module.chapitres.map((chapitre, chIndex) => (
                <div key={chapitre.id} className="border border-slate-100 rounded-xl overflow-hidden">
                  <div className="bg-slate-50 px-4 py-2.5 font-bold text-sm text-ink">
                    📖 Chapitre {chIndex + 1} — {chapitre.titre}
                  </div>

                  <div className="p-3 space-y-3">
                    {chapitre.cours.map((c, cIndex) => {
                      const coursStatut = isApprenant
                        ? progression?.modules
                            ?.find((m) => m.id === module.id)
                            ?.chapitres?.find((ch) => ch.id === chapitre.id)
                            ?.cours?.find((x) => x.id === c.id)
                        : null;
                      const isLocked = isApprenant && progression?.is_enrolled && coursStatut && !coursStatut.is_unlocked;
                      const isDone = isApprenant && coursStatut?.is_complete;

                      return (
                        <div
                          key={c.id}
                          className={`border rounded-xl p-3.5 ${
                            isLocked
                              ? "border-slate-100 opacity-50"
                              : isDone
                              ? "border-green/30 bg-green/5"
                              : "border-slate-100"
                          }`}
                        >
                          <div className="font-bold text-sm text-ink mb-2 flex items-center gap-2">
                            {isApprenant && progression?.is_enrolled && (
                              <span>{isLocked ? "🔒" : isDone ? "✅" : "🔓"}</span>
                            )}
                            {mIndex + 1}.{chIndex + 1}.{cIndex + 1} {c.titre}
                          </div>
                          {c.description && <p className="text-xs text-ink-soft mb-2">{c.description}</p>}

                          {!isLocked && (
                            <button
                              onClick={() => afficherResume(c.id)}
                              disabled={resumeCours.isPending}
                              className="text-xs font-bold text-violet mb-2 flex items-center gap-1"
                            >
                              🤖 {resumeCours.isPending ? "Nova réfléchit..." : "Résumer avec Nova"}
                            </button>
                          )}
                          {resumeAffiche[c.id] && (
                            <div className="bg-violet/5 border border-violet/20 rounded-xl p-3 mb-2 text-sm text-ink-soft leading-relaxed">
                              {resumeAffiche[c.id]}
                            </div>
                          )}

                          {c.ressources.length > 0 && !isLocked && (
                            <div className="space-y-2 mb-2">
                              {c.ressources.map((r) => (
                                <RessourceCard key={r.id} ressource={r} formationId={id} canEdit={canEdit} />
                              ))}
                            </div>
                          )}

                          {c.activites?.length > 0 && !isLocked && (
                            <div className="flex flex-wrap gap-2 mb-2">
                              {c.activites.map((act) => (
                                <a
                                  key={act.id}
                                  href={`/activites/${act.id}`}
                                  className="bg-violet/10 text-violet-dark rounded-full px-3 py-1 text-xs font-bold"
                                >
                                  {ACTIVITE_ICONS[act.type]} {act.titre}
                                </a>
                              ))}
                            </div>
                          )}

                          {isApprenant && progression?.is_enrolled && !isLocked && (
                            <div className="flex items-center gap-3 flex-wrap">
                              {!isDone && (
                                <button
                                  onClick={() => completeCours.mutate(c.id)}
                                  disabled={completeCours.isPending}
                                  className="bg-green text-white rounded-full px-4 py-1.5 text-xs font-bold disabled:opacity-50"
                                >
                                  Marquer comme terminé ✓
                                </button>
                              )}
                              <Link
                                to={`/courses/${formation.id}/player?cours=${c.id}`}
                                className="text-xs font-bold text-sky"
                              >
                                🎬 Lire le cours
                              </Link>
                              <a href={`/ai-tutor?formation=${formation.id}`} className="text-xs font-bold text-violet">
                                🤖 Demander de l'aide à Nova
                              </a>
                            </div>
                          )}

                          {isLocked && (
                            <p className="text-xs text-ink-faint italic">
                              Termine le cours précédent pour débloquer celui-ci.
                            </p>
                          )}

                          {canEdit && (
                            <div className="flex flex-wrap gap-3 mt-2">
                              <button onClick={() => setRessourceModalCoursId(c.id)} className="text-xs font-bold text-sky">
                                + Ajouter une ressource
                              </button>
                              <button onClick={() => setActiviteModalCoursId(c.id)} className="text-xs font-bold text-violet">
                                + Activité
                              </button>
                              <button onClick={() => setGenerateQuizCoursId(c.id)} className="text-xs font-bold text-violet">
                                🤖 Générer un quiz
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {canEdit && (
                      coursForm === chapitre.id ? (
                        <CoursInlineForm
                          onCancel={() => setCoursForm(null)}
                          onSubmit={async (data) => {
                            await addCours.mutateAsync({
                              chapitreId: chapitre.id,
                              payload: { ...data, ordre: chapitre.cours.length },
                            });
                            setCoursForm(null);
                          }}
                        />
                      ) : (
                        <button onClick={() => setCoursForm(chapitre.id)} className="text-sm font-bold text-violet">
                          + Ajouter un cours
                        </button>
                      )
                    )}
                  </div>
                </div>
              ))}

              {/* Évaluation(s) de fin de module */}
              {evaluations
                ?.filter((e) => e.type === "fin_module" && e.module_id === module.id)
                .map((e) => (
                  <EvaluationBadge key={e.id} evaluation={e} formationId={id} />
                ))}
              {canEdit && (
                <button
                  onClick={() => setShowCreateEvalModuleId(module.id)}
                  className="text-xs font-bold text-sky"
                >
                  + Évaluation de fin de module
                </button>
              )}

              {canEdit && (
                chapitreForm === module.id ? (
                  <ChapitreInlineForm
                    onCancel={() => setChapitreForm(null)}
                    onSubmit={async (data) => {
                      await addChapitreHook.mutateAsync({
                        moduleId: module.id,
                        payload: { ...data, ordre: module.chapitres.length },
                      });
                      setChapitreForm(null);
                    }}
                  />
                ) : (
                  <button onClick={() => setChapitreForm(module.id)} className="text-sm font-bold text-sky">
                    + Ajouter un chapitre
                  </button>
                )
              )}
            </div>
          </div>
        ))}

        {canEdit && (
          <form onSubmit={submitModule} className="bg-white rounded-2xl p-4 shadow-sm flex gap-2.5">
            <input
              value={newModuleTitre}
              onChange={(e) => setNewModuleTitre(e.target.value)}
              placeholder="Titre du nouveau module..."
              className="flex-1 border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-2.5 text-sm outline-none"
            />
            <button
              type="submit"
              className="bg-gradient-to-br from-sky to-violet text-white rounded-xl px-5 font-extrabold text-sm"
            >
              + Module
            </button>
          </form>
        )}

        {/* ─── Évaluation finale du parcours — affichée UNE SEULE FOIS, hors de la boucle des modules ─── */}
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <h3 className="font-extrabold text-ink mb-3">🏁 Évaluation finale du parcours</h3>
          {evaluations?.filter((e) => e.type === "finale").map((e) => (
            <EvaluationBadge key={e.id} evaluation={e} formationId={id} />
          ))}
          {canEdit && !evaluations?.some((e) => e.type === "finale") && (
            <button onClick={() => setShowCreateEvalModuleId("finale")} className="text-xs font-bold text-violet">
              + Créer l'évaluation finale
            </button>
          )}
        </div>
      </div>

      {/* ─── Modals ─── */}
      {activiteModalCoursId && (
        <ActiviteFormModal
          coursId={activiteModalCoursId}
          onClose={() => setActiviteModalCoursId(null)}
        />
      )}

      {ressourceModalCoursId && (
        <RessourceUploadModal
          coursId={ressourceModalCoursId}
          formationId={id}
          onClose={() => setRessourceModalCoursId(null)}
        />
      )}

      {generateQuizCoursId && (
        <GenerateQuizModal
          coursId={generateQuizCoursId}
          onClose={() => setGenerateQuizCoursId(null)}
        />
      )}

      {showCreateEvalModuleId && (
        <CreateEvaluationModal
          moduleId={showCreateEvalModuleId}
          formationId={id}
          onClose={() => setShowCreateEvalModuleId(null)}
        />
      )}
    </div>
  );
}

// ─── Sous-formulaires inline ───

function CoursInlineForm({ onSubmit, onCancel }) {
  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");
  return (
    <div className="bg-slate-50 rounded-xl p-3 space-y-2">
      <input
        value={titre}
        onChange={(e) => setTitre(e.target.value)}
        placeholder="Titre du cours"
        className="w-full border-2 border-slate-200 focus:border-sky rounded-lg px-3 py-2 text-sm outline-none"
      />
      <input
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optionnel)"
        className="w-full border-2 border-slate-200 focus:border-sky rounded-lg px-3 py-2 text-sm outline-none"
      />
      <div className="flex gap-2">
        <button
          onClick={() => titre.trim() && onSubmit({ titre, description })}
          className="bg-violet text-white rounded-lg px-3.5 py-1.5 text-xs font-bold"
        >
          Ajouter
        </button>
        <button onClick={onCancel} className="text-ink-faint text-xs font-bold">Annuler</button>
      </div>
    </div>
  );
}

function ChapitreInlineForm({ onSubmit, onCancel }) {
  const [titre, setTitre] = useState("");
  return (
    <div className="bg-slate-50 rounded-xl p-3 space-y-2">
      <input
        value={titre}
        onChange={(e) => setTitre(e.target.value)}
        placeholder="Titre du chapitre"
        className="w-full border-2 border-slate-200 focus:border-sky rounded-lg px-3 py-2 text-sm outline-none"
      />
      <div className="flex gap-2">
        <button
          onClick={() => titre.trim() && onSubmit({ titre })}
          className="bg-sky text-white rounded-lg px-3.5 py-1.5 text-xs font-bold"
        >
          Ajouter
        </button>
        <button onClick={onCancel} className="text-ink-faint text-xs font-bold">Annuler</button>
      </div>
    </div>
  );
}

function EvaluationBadge({ evaluation, formationId }) {
  return (
    <Link
      to={`/evaluations/${evaluation.id}?formation=${formationId}`}
      className={`flex items-center justify-between rounded-xl px-4 py-3 mb-2 border-2 ${
        !evaluation.is_unlocked
          ? "border-slate-100 opacity-50"
          : evaluation.reussie
          ? "border-green/30 bg-green/5"
          : "border-violet/20 bg-violet/5"
      }`}
    >
      <span className="font-bold text-sm text-ink flex items-center gap-2">
        {!evaluation.is_unlocked ? "🔒" : evaluation.reussie ? "✅" : "📝"} {evaluation.titre}
      </span>
      {evaluation.meilleur_score !== null && (
        <span className="text-xs font-bold text-ink-soft">{evaluation.meilleur_score}%</span>
      )}
    </Link>
  );
}

function CreateEvaluationModal({ moduleId, formationId, onClose }) {
  const isFinale = moduleId === "finale";
  const [titre, setTitre] = useState(isFinale ? "Évaluation finale" : "Évaluation de fin de module");
  const [seuil, setSeuil] = useState(60);
  const createEvaluation = useCreateEvaluation(formationId);

  const submit = async () => {
    await createEvaluation.mutateAsync({
      titre,
      type: isFinale ? "finale" : "fin_module",
      seuil_reussite: Number(seuil),
      module_id: isFinale ? null : moduleId,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="font-extrabold text-lg text-ink mb-4">Nouvelle évaluation</h2>
        <div className="space-y-3">
          <input
            value={titre}
            onChange={(e) => setTitre(e.target.value)}
            className="w-full border-2 border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none"
          />
          <div>
            <label className="block text-xs font-extrabold text-ink-soft mb-1.5">Seuil de réussite (%)</label>
            <input
              type="number"
              value={seuil}
              onChange={(e) => setSeuil(e.target.value)}
              min={1}
              max={100}
              className="w-24 border-2 border-slate-200 rounded-xl px-3 py-2 text-sm outline-none"
            />
          </div>
          <p className="text-xs text-ink-faint">Tu pourras ajouter les questions juste après la création.</p>
          <div className="flex gap-2">
            <button onClick={submit} className="flex-1 bg-violet text-white rounded-xl py-2.5 font-bold text-sm">
              Créer
            </button>
            <button onClick={onClose} className="text-ink-faint text-sm font-bold px-3">Annuler</button>
          </div>
        </div>
      </div>
    </div>
  );
}