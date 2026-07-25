import { useState, useMemo, useEffect, useRef } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { useFormationDetail } from "../hooks/useFormations";
import { useProgression, useCompleteCours } from "../hooks/useProgression";
import { useResumeCours } from "../hooks/useTuteurIA";
import { useAuthStore } from "../store/authStore";
import { ressourceService } from "../services/ressourceService";

const ACTIVITE_ICONS = { quiz: "🧩", exercice: "💻", projet: "🚀", examen: "📝" };
const RESSOURCE_ICONS = { pdf: "📄", video: "🎥", image: "🖼️", document: "📁", archive: "🗜️", lien: "🔗" };

export default function CoursPlayer() {
  const { id: formationId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);

  const { data: formation, isLoading } = useFormationDetail(formationId);
  const isApprenant = user?.role === "apprenant";
  const { data: progression } = useProgression(isApprenant ? formationId : null);
  const completeCours = useCompleteCours(formationId);
  const resumeCours = useResumeCours();
  const [resume, setResume] = useState(null);
  const [sidebarModuleOpen, setSidebarModuleOpen] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [resumeLoading, setResumeLoading] = useState(false);
  const contentRef = useRef(null);

  // Aplati la hiérarchie modules → chapitres → cours en une liste ordonnée
  const flatCours = useMemo(() => {
    if (!formation) return [];
    const list = [];
    formation.modules.forEach((module) => {
      module.chapitres.forEach((chapitre) => {
        chapitre.cours.forEach((cours) => {
          list.push({ cours, chapitre, module });
        });
      });
    });
    return list;
  }, [formation]);

  const getStatut = (coursId) => {
    if (!isApprenant || !progression) return null;
    for (const module of progression.modules) {
      for (const chapitre of module.chapitres) {
        const found = chapitre.cours.find((c) => c.id === coursId);
        if (found) return found;
      }
    }
    return null;
  };

  // Restore scroll position on cours change
  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0;
  }, [searchParams.get("cours")]);

  const selectedCoursId = searchParams.get("cours") || flatCours[0]?.cours.id;
  const currentIndex = flatCours.findIndex((f) => f.cours.id === selectedCoursId);
  const current = flatCours[currentIndex];

  // Computed: count completed
  const completedCount = useMemo(() => {
    if (!progression) return 0;
    let count = 0;
    for (const m of progression.modules) {
      for (const ch of m.chapitres) {
        for (const c of ch.cours) {
          if (c.is_complete) count++;
        }
      }
    }
    return count;
  }, [progression]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-100px)]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-sky/30 border-t-sky mx-auto mb-4" />
          <p className="text-ink-faint text-sm">Chargement du lecteur...</p>
        </div>
      </div>
    );
  }

  if (!formation) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-100px)]">
        <div className="text-center">
          <div className="text-5xl mb-3">📭</div>
          <p className="font-bold text-ink">Formation introuvable</p>
          <button onClick={() => navigate("/courses")} className="text-sm text-sky font-bold mt-2">
            ← Retour au catalogue
          </button>
        </div>
      </div>
    );
  }

  if (!current) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-100px)]">
        <div className="text-center">
          <div className="text-5xl mb-3">📦</div>
          <p className="font-bold text-ink">Cette formation n'a pas encore de contenu</p>
          <button onClick={() => navigate(`/courses/${formationId}`)} className="text-sm text-sky font-bold mt-2">
            ← Retour à la formation
          </button>
        </div>
      </div>
    );
  }

  const currentStatut = getStatut(current.cours.id);
  const isLocked = isApprenant && progression?.is_enrolled && currentStatut && !currentStatut.is_unlocked;
  const isDone = isApprenant && currentStatut?.is_complete;

  const selectCours = (coursId) => {
    setSearchParams({ cours: coursId });
    setResume(null);
  };

  const goTo = (offset) => {
    const target = flatCours[currentIndex + offset];
    if (target) selectCours(target.cours.id);
  };

  const afficherResume = async () => {
    setResumeLoading(true);
    try {
      const res = await resumeCours.mutateAsync(current.cours.id);
      setResume(res.data.resume);
    } catch {
      setResume("Impossible de générer le résumé pour le moment.");
    } finally {
      setResumeLoading(false);
    }
  };

  const ressources = current.cours.ressources || [];
  const principale =
    ressources.find((r) => r.type === "video") ||
    ressources.find((r) => r.type === "pdf") ||
    ressources.find((r) => r.type === "image");
  const autresRessources = ressources.filter((r) => r.id !== principale?.id);

  // Scroll sidebar item into view if selected
  const sidebarRef = useRef(null);
  useEffect(() => {
    if (sidebarRef.current) {
      const active = sidebarRef.current.querySelector('[data-active="true"]');
      if (active) active.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [selectedCoursId]);

  return (
    <div className="relative flex h-[calc(100vh-64px)] bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
      {/* ─── Mobile toggle ─── */}
      <button
        onClick={() => setSidebarOpen((s) => !s)}
        className="lg:hidden fixed bottom-6 left-6 z-30 bg-gradient-to-br from-sky to-violet text-white w-12 h-12 rounded-full shadow-lg flex items-center justify-center text-xl"
        aria-label="Toggle sidebar"
      >
        {sidebarOpen ? "✕" : "☰"}
      </button>

      {/* ─── Sidebar gauche ─── */}
      <div
        ref={sidebarRef}
        className={`${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 transition-transform duration-300 ease-in-out absolute lg:relative z-20 w-[280px] lg:w-[300px] flex-shrink-0 bg-white border-r border-slate-100 overflow-y-auto h-full`}
      >
        {/* En-tête sidebar */}
        <div className="sticky top-0 bg-white z-10 border-b border-slate-100">
          <div className="p-4">
            <button
              onClick={() => navigate(`/courses/${formationId}`)}
              className="text-[11px] font-bold text-ink-faint hover:text-sky transition mb-1 flex items-center gap-1"
            >
              ← Retour formation
            </button>
            <h2 className="font-extrabold text-sm text-ink leading-snug line-clamp-2">{formation.titre}</h2>
            {isApprenant && progression?.is_enrolled && (
              <div className="mt-2">
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-ink-faint font-semibold">Progression</span>
                  <span className="font-black text-sky">{progression.progression_percent}%</span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-sky to-violet rounded-full transition-all duration-500"
                    style={{ width: `${progression.progression_percent}%` }}
                  />
                </div>
                <p className="text-[10px] text-ink-faint mt-1">
                  {completedCount}/{flatCours.length} leçons terminées
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Liste des modules */}
        {formation.modules.map((module, mIndex) => {
          const isOpen = sidebarModuleOpen[module.id] ?? true;
          return (
            <div key={module.id} className="border-b border-slate-50">
              <button
                onClick={() =>
                  setSidebarModuleOpen((s) => ({ ...s, [module.id]: !isOpen }))
                }
                className="w-full flex justify-between items-center px-4 py-2.5 bg-slate-50/80 hover:bg-slate-100 transition text-xs font-extrabold text-ink"
              >
                <span className="truncate">
                  {mIndex + 1}. {module.titre}
                </span>
                <svg
                  className={`w-3.5 h-3.5 flex-shrink-0 text-ink-faint transition-transform ${isOpen ? "rotate-180" : ""}`}
                  fill="none" stroke="currentColor" viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {isOpen &&
                module.chapitres.map((chapitre) => (
                  <div key={chapitre.id}>
                    <div className="px-4 pt-2.5 pb-1 text-[10px] font-bold text-ink-faint uppercase tracking-wider">
                      {chapitre.titre}
                    </div>
                    {chapitre.cours.map((c) => {
                      const statut = getStatut(c.id);
                      const locked = isApprenant && progression?.is_enrolled && statut && !statut.is_unlocked;
                      const done = isApprenant && statut?.is_complete;
                      const isSelected = c.id === selectedCoursId;
                      return (
                        <button
                          key={c.id}
                          data-active={isSelected ? "true" : "false"}
                          onClick={() => {
                            selectCours(c.id);
                            if (window.innerWidth < 1024) setSidebarOpen(false);
                          }}
                          className={`w-full text-left flex items-center gap-2.5 px-4 py-2 text-xs transition-all ${
                            isSelected
                              ? "bg-sky/10 text-sky-dark font-bold border-l-2 border-sky"
                              : "text-ink-soft hover:bg-slate-50 border-l-2 border-transparent"
                          } ${locked ? "opacity-50" : ""}`}
                        >
                          <span className="flex-shrink-0 w-4 text-center text-[11px]">
                            {locked ? "🔒" : done ? "✅" : "▶️"}
                          </span>
                          <span className="truncate">{c.titre}</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
            </div>
          );
        })}
      </div>

      {/* ─── Overlay mobile ─── */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden fixed inset-0 bg-black/30 z-10"
        />
      )}

      {/* ─── Contenu principal ─── */}
      <div ref={contentRef} className="flex-1 overflow-y-auto bg-page">
        {isLocked ? (
          <div className="flex flex-col items-center justify-center h-full text-center gap-3 p-8">
            <div className="text-5xl">🔒</div>
            <p className="font-extrabold text-lg text-ink">Leçon verrouillée</p>
            <p className="text-ink-soft text-sm max-w-xs">
              Termine la leçon précédente pour débloquer celle-ci.
            </p>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto p-4 lg:p-8">
            {/* Fil d'Ariane */}
            <div className="flex items-center gap-2 text-[11px] text-ink-faint font-semibold mb-3 flex-wrap">
              <span>{current.module.titre}</span>
              <span>·</span>
              <span>{current.chapitre.titre}</span>
              <span>·</span>
              <span className="text-ink">{current.cours.titre}</span>
            </div>

            {/* Titre + statut */}
            <div className="flex items-start justify-between gap-3 mb-4">
              <h1 className="font-black text-2xl lg:text-3xl text-ink leading-tight">
                {current.cours.titre}
              </h1>
              {isDone && (
                <span className="bg-green/10 text-green-dark rounded-full px-3 py-1.5 text-xs font-bold whitespace-nowrap flex-shrink-0">
                  ✅ Terminé
                </span>
              )}
            </div>

            {current.cours.description && (
              <p className="text-ink-soft text-sm lg:text-base mb-6 leading-relaxed">
                {current.cours.description}
              </p>
            )}

            {/* ─── Lecteur vedette : vidéo ─── */}
            {principale?.type === "video" && (
              <div className="bg-black rounded-xl overflow-hidden mb-6 shadow-lg">
                <video
                  key={principale.id}
                  controls
                  preload="metadata"
                  className="w-full"
                  style={{ maxHeight: 520 }}
                >
                  <source
                    src={ressourceService.downloadUrl(principale.id, accessToken)}
                    type={principale.mime_type || "video/mp4"}
                  />
                </video>
              </div>
            )}

            {/* ─── Lecteur vedette : PDF ─── */}
            {principale?.type === "pdf" && (
              <div className="mb-6 rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 flex items-center justify-between">
                  <span className="text-xs font-bold text-ink-soft flex items-center gap-2">
                    📄 {principale.titre}
                  </span>
                  <a
                    href={ressourceService.downloadUrl(principale.id, accessToken)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-sky"
                  >
                    Ouvrir dans un nouvel onglet ↗
                  </a>
                </div>
                <iframe
                  title={principale.titre}
                  src={ressourceService.downloadUrl(principale.id, accessToken)}
                  className="w-full bg-white"
                  style={{ height: 620 }}
                />
              </div>
            )}

            {/* ─── Lecteur vedette : image ─── */}
            {principale?.type === "image" && (
              <div className="mb-6 rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 flex items-center justify-between">
                  <span className="text-xs font-bold text-ink-soft flex items-center gap-2">
                    🖼️ {principale.titre}
                  </span>
                  <a
                    href={ressourceService.downloadUrl(principale.id, accessToken)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-sky"
                  >
                    Ouvrir ↗
                  </a>
                </div>
                <img
                  src={ressourceService.downloadUrl(principale.id, accessToken)}
                  alt={principale.titre}
                  className="w-full object-contain bg-white"
                  style={{ maxHeight: 520 }}
                />
              </div>
            )}

            {/* ─── Résumé Nova ─── */}
            <div className="mb-6">
              <button
                onClick={afficherResume}
                disabled={resumeLoading}
                className="inline-flex items-center gap-2 bg-violet/5 hover:bg-violet/10 border border-violet/20 rounded-xl px-4 py-2.5 text-xs font-bold text-violet-dark transition disabled:opacity-50"
              >
                {resumeLoading ? (
                  <>
                    <span className="animate-spin w-4 h-4 border-2 border-violet/30 border-t-violet rounded-full" />
                    Nova réfléchit...
                  </>
                ) : (
                  <>🤖 Résumer cette leçon avec Nova</>
                )}
              </button>

              {resume && (
                <div className="mt-3 bg-violet/5 border border-violet/20 rounded-xl p-4 text-sm text-ink-soft leading-relaxed">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-6 h-6 rounded-full bg-violet/20 flex items-center justify-center text-xs">🤖</span>
                    <span className="font-bold text-violet-dark text-xs">Nova — Résumé IA</span>
                  </div>
                  {resume}
                </div>
              )}
            </div>

            {/* ─── Ressources secondaires ─── */}
            {autresRessources.length > 0 && (
              <div className="mb-6">
                <p className="text-xs font-extrabold text-ink-soft uppercase tracking-wider mb-3">
                  📎 Ressources jointes ({autresRessources.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {autresRessources.map((r) => (
                    <a
                      key={r.id}
                      href={
                        r.type === "lien"
                          ? r.url
                          : ressourceService.downloadUrl(r.id, accessToken)
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="bg-white border border-slate-200 hover:border-sky/30 rounded-full px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 text-ink-soft hover:text-sky-dark transition shadow-sm"
                    >
                      {RESSOURCE_ICONS[r.type]} {r.titre}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* ─── Activités ─── */}
            {current.cours.activites?.length > 0 && (
              <div className="mb-6">
                <p className="text-xs font-extrabold text-ink-soft uppercase tracking-wider mb-3">
                  🎯 Activités ({current.cours.activites.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {current.cours.activites.map((act) => (
                    <a
                      key={act.id}
                      href={`/activites/${act.id}`}
                      className="bg-violet/10 text-violet-dark hover:bg-violet/20 rounded-full px-3.5 py-2 text-xs font-bold transition"
                    >
                      {ACTIVITE_ICONS[act.type]} {act.titre}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* ─── Aide Nova ─── */}
            {isApprenant && (
              <a
                href={`/ai-tutor?formation=${formationId}`}
                className="inline-flex items-center gap-2 text-xs font-bold text-violet mb-8 hover:text-violet-dark transition"
              >
                🤖 Demander de l'aide à Nova pour cette leçon
              </a>
            )}

            {/* ─── Barre de navigation Précédent / Suivant ─── */}
            <div className="flex items-center justify-between border-t border-slate-200 pt-5 mt-2">
              <button
                onClick={() => goTo(-1)}
                disabled={currentIndex === 0}
                className="flex items-center gap-1.5 text-sm font-bold text-ink-soft hover:text-ink transition disabled:opacity-30"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                </svg>
                Précédent
              </button>

              <div className="flex items-center gap-3">
                {isApprenant && progression?.is_enrolled && !isDone && (
                  <button
                    onClick={() => completeCours.mutate(current.cours.id)}
                    disabled={completeCours.isPending}
                    className="bg-green hover:bg-green-dark text-white rounded-full px-5 py-2.5 text-sm font-bold transition disabled:opacity-50 shadow-sm"
                  >
                    {completeCours.isPending ? "..." : "Marquer comme terminé ✓"}
                  </button>
                )}
              </div>

              <button
                onClick={() => goTo(1)}
                disabled={currentIndex >= flatCours.length - 1}
                className="flex items-center gap-1.5 text-sm font-bold text-sky hover:text-sky-dark transition disabled:opacity-30"
              >
                Suivant
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            {/* Piste de progression linéaire */}
            <div className="mt-6 flex items-center gap-1.5">
              {flatCours.map((f, i) => {
                const s = getStatut(f.cours.id);
                const done = s?.is_complete;
                const active = f.cours.id === selectedCoursId;
                return (
                  <button
                    key={f.cours.id}
                    onClick={() => selectCours(f.cours.id)}
                    className={`h-1.5 rounded-full flex-1 transition-all ${
                      active
                        ? "bg-sky"
                        : done
                        ? "bg-green"
                        : "bg-slate-200 hover:bg-slate-300"
                    }`}
                    title={`${f.cours.titre}${done ? " ✅" : ""}`}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

