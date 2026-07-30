import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useMesFormations } from "../hooks/useProgression";
import {
  useTuteurStatus,
  useSessions,
  useSessionMessages,
  useCreateSession,
  useSendSessionMessage,
  useQuizResults,
  useRenameSession,
  useDeleteSession,
} from "../hooks/useTuteurIA";

import { tuteurIAService } from "../services/tuteurIAService";

import Mascot from "../components/Mascot";
import MiniQuizPreview from "../components/MiniQuizPreview";

export default function AITutor() {
  const [searchParams] = useSearchParams();
  const { data: mesFormations } = useMesFormations();
  const { data: sessions } = useSessions();

  // États principaux
  const [formationId, setFormationId] = useState(
    searchParams.get("formation") || null
  );
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [docUploade, setDocUploade] = useState(null);
  const [quizGenere, setQuizGenere] = useState(null);

  // États UI
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [mobileChatSidebarOpen, setMobileChatSidebarOpen] = useState(false);
  const [showQuizHistory, setShowQuizHistory] = useState(false);
  const [editingSessionId, setEditingSessionId] = useState(null);
  const [editTitre, setEditTitre] = useState("");

  const fileInputRef = useRef(null);
  const endRef = useRef(null);

  // Hooks React Query
  const { data: statutFormation } = useTuteurStatus(formationId);
  const { data: sessionMessages } = useSessionMessages(sessionId);
  const createSession = useCreateSession();
  const sendSessionMessage = useSendSessionMessage();
  const { data: quizResults } = useQuizResults();
  const renameSession = useRenameSession();
  const deleteSession = useDeleteSession();

  // ==================== SYNCHRONISATION MESSAGES ====================
  useEffect(() => {
    if (sessionMessages) {
      const formatted = sessionMessages.map((m) => ({
        id: m.id,
        role: m.role === "assistant" ? "ai" : "user",
        text: m.contenu,
      }));
      setMessages(formatted);
    } else if (!sessionId) {
      // ne pas écraser un affichage local (ex. résultat quiz depuis l'historique)
    } else {
      setMessages([]);
    }
  }, [sessionMessages, sessionId]);

  // Scroll automatique
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, quizGenere]);

  // ==================== ACTIONS ====================
  const nouvelleConversation = useCallback(() => {
    setSessionId(null);
    setMessages([]);
    setDocUploade(null);
    setQuizGenere(null);
    setInput("");
    setEditingSessionId(null);
    setEditTitre("");
  }, []);

  const ouvrirSession = useCallback((id) => {
    setSessionId(id);
    setDocUploade(null);
    setQuizGenere(null);
    setEditingSessionId(null);
    setEditTitre("");
  }, []);

  const afficherQuizResultat = useCallback((qr) => {
    setSessionId(null);
    setQuizGenere(null);
    setDocUploade(null);

    const lignes = [
      `📋 Résultat du quiz : ${qr.score}/${qr.total} (${qr.pourcentage}%)`,
      qr.message || "",
      "",
    ];

    (qr.corrections || []).forEach((c) => {
      const num = c.numero ?? "?";
      const texte = c.texte || `Question ${num}`;
      const choix = c.choix || [];
      const idxUser = c.reponse_utilisateur;
      const idxOk = c.reponse_correcte;
      const reponseUser =
        typeof idxUser === "number" && choix[idxUser] != null
          ? choix[idxUser]
          : "—";
      const bonne =
        typeof idxOk === "number" && choix[idxOk] != null ? choix[idxOk] : "—";
      const statut = c.est_correct ? "✅" : "❌";

      lignes.push(`${statut} Q${num}. ${texte}`);
      lignes.push(`   Ta réponse : ${reponseUser}`);
      if (!c.est_correct) lignes.push(`   Bonne réponse : ${bonne}`);
      if (c.explication) lignes.push(`   💡 ${c.explication}`);
      lignes.push("");
    });

    setMessages([
      {
        id: "quiz-" + qr.id,
        role: "ai",
        text: lignes.join("\n").trim(),
      },
    ]);
  }, []);

  const handleRename = useCallback(
    async (id) => {
      const titre = editTitre.trim();
      if (!titre) {
        setEditingSessionId(null);
        setEditTitre("");
        return;
      }
      try {
        await renameSession.mutateAsync({ sessionId: id, titre });
      } catch {
        // silencieux
      } finally {
        setEditingSessionId(null);
        setEditTitre("");
      }
    },
    [editTitre, renameSession]
  );

  const handleDelete = useCallback(
    async (id) => {
      if (!window.confirm("Supprimer cette conversation ?")) return;
      try {
        await deleteSession.mutateAsync(id);
        if (sessionId === id) {
          nouvelleConversation();
        }
      } catch {
        // optionnel
      }
    },
    [deleteSession, sessionId, nouvelleConversation]
  );

  // Upload PDF
  const handleUploadPDF = async (file) => {
    if (!file) return;
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await tuteurIAService.extrairePDF(formData);
      const uploadedDoc = { nom: file.name, texte: res.data.texte };

      setDocUploade(uploadedDoc);
      setMessages((prev) => [
        ...prev,
        { role: "system", text: `📄 PDF ajouté : ${file.name}` },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "Impossible de lire ce PDF.", error: true },
      ]);
    } finally {
      setUploading(false);
    }
  };

  // Envoi message principal
  const sendMessage = useCallback(
    async (text = input) => {
      if (!text?.trim() || sending) return;

      const userMessage = text.trim();
      setInput("");
      setSending(true);

      setMessages((prev) => [...prev, { role: "user", text: userMessage }]);

      try {
        let activeSessionId = sessionId;

        if (!activeSessionId) {
          const res = await createSession.mutateAsync(formationId);
          activeSessionId = res.data?.id ?? res.id;
          setSessionId(activeSessionId);
        }

        const res = await sendSessionMessage.mutateAsync({
          sessionId: activeSessionId,
          question: userMessage,
          contexte: docUploade?.texte || null,
        });

        const reponse = res?.reponse || res?.data?.reponse || "";

        if (reponse) {
          setMessages((prev) => [...prev, { role: "ai", text: reponse }]);
        }
      } catch (err) {
        const errorMsg =
          err.response?.data?.detail || "Une erreur est survenue.";
        setMessages((prev) => [
          ...prev,
          { role: "ai", text: errorMsg, error: true },
        ]);
      } finally {
        setSending(false);
      }
    },
    [
      input,
      sending,
      sessionId,
      formationId,
      docUploade,
      createSession,
      sendSessionMessage,
    ]
  );

  // Résumé document
  const resumerDocument = useCallback(async () => {
    if (!docUploade || sending) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", text: `Résume ${docUploade.nom}` },
    ]);
    setSending(true);

    try {
      const res = await tuteurIAService.resumerTexte(docUploade.texte);
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: res.data.resume },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "Erreur lors du résumé.", error: true },
      ]);
    } finally {
      setSending(false);
    }
  }, [docUploade, sending]);

  // Génération quiz — crée une session si besoin pour pouvoir enregistrer le résultat
  const genererQuizDocument = useCallback(async () => {
    if (!docUploade || sending) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", text: "Génère un quiz sur ce document" },
    ]);
    setSending(true);

    try {
      let activeSessionId = sessionId;
      if (!activeSessionId) {
        const res = await createSession.mutateAsync(formationId);
        activeSessionId = res.data?.id ?? res.id;
        setSessionId(activeSessionId);
      }

      const res = await tuteurIAService.genererQuizTexte(docUploade.texte, 5);
      setQuizGenere(res.data);
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: `${res.data.length} questions générées !` },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: "Erreur lors de la génération du quiz.",
          error: true,
        },
      ]);
    } finally {
      setSending(false);
    }
  }, [docUploade, sending, sessionId, formationId, createSession]);

  // ==================== RENDU ====================
  const allMessages = useMemo(() => messages, [messages]);

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-8">
      {/* Bouton toggle sidebar mobile */}
      <button
        onClick={() => setMobileChatSidebarOpen(true)}
        className="lg:hidden flex items-center gap-1.5 text-xs font-bold text-violet mb-3 bg-white rounded-xl px-3 py-2 shadow-sm border border-slate-100"
      >
        ☰ Liste des conversations
      </button>

      <div className="relative grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-4">
        {/* Overlay mobile */}
        {mobileChatSidebarOpen && (
          <div
            onClick={() => setMobileChatSidebarOpen(false)}
            className="lg:hidden fixed inset-0 bg-black/30 z-30"
          />
        )}

        {/* Sidebar conversations */}
        <div
          className={`
            bg-white rounded-2xl border border-slate-100 p-3 overflow-y-auto
            ${mobileChatSidebarOpen ? "translate-x-0" : "-translate-x-full"}
            lg:translate-x-0
            fixed lg:relative inset-y-0 left-0 z-40 w-[260px] lg:w-auto
            transition-transform duration-300 ease-in-out
            h-full lg:h-[calc(100vh-120px)] min-h-[300px]
          `}
        >
          {/* Header sidebar mobile */}
          <div className="flex items-center justify-between lg:hidden mb-2 pb-2 border-b border-slate-100">
            <span className="font-extrabold text-sm text-ink">Conversations</span>
            <button
              onClick={() => setMobileChatSidebarOpen(false)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-ink-faint hover:bg-slate-100"
            >
              ✕
            </button>
          </div>

          <button
            onClick={() => {
              nouvelleConversation();
              setMobileChatSidebarOpen(false);
            }}
            className="w-full bg-violet/10 text-violet font-bold text-xs rounded-xl py-2.5 mb-3 hover:bg-violet/20 transition-colors"
          >
            + Nouvelle conversation
          </button>

          {/* Liste des conversations */}
          {!sessions?.length ? (
            <p className="text-[11px] text-ink-faint text-center px-2 mt-4">
              Aucune conversation.
            </p>
          ) : (
            sessions.map((s) => (
              <div
                key={s.id}
                className={`group flex items-center gap-1 rounded-lg mb-1 ${
                  sessionId === s.id ? "bg-sky/10" : "hover:bg-slate-50"
                }`}
              >
                {editingSessionId === s.id ? (
                  <form
                    className="flex-1 flex gap-1 px-1 py-1"
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleRename(s.id);
                    }}
                  >
                    <input
                      autoFocus
                      value={editTitre}
                      onChange={(e) => setEditTitre(e.target.value)}
                      onBlur={() => handleRename(s.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") {
                          setEditingSessionId(null);
                          setEditTitre("");
                        }
                      }}
                      className="flex-1 text-xs px-2 py-1.5 rounded border border-violet/30 outline-none focus:ring-1 focus:ring-violet/40"
                      maxLength={60}
                      placeholder="Titre de la conversation"
                    />
                  </form>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        ouvrirSession(s.id);
                        setMobileChatSidebarOpen(false);
                      }}
                      className={`flex-1 text-left px-3 py-2.5 text-xs truncate transition-colors ${
                        sessionId === s.id
                          ? "text-sky-dark font-bold"
                          : "text-ink-soft"
                      }`}
                    >
                      {s.titre || "Nouvelle discussion"}
                    </button>
                    <div className="flex opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity pr-1 gap-0.5">
                      <button
                        type="button"
                        title="Renommer"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingSessionId(s.id);
                          setEditTitre(s.titre || "");
                        }}
                        className="w-6 h-6 rounded text-[11px] text-ink-faint hover:bg-violet/10 hover:text-violet flex items-center justify-center"
                      >
                        ✎
                      </button>
                      <button
                        type="button"
                        title="Supprimer"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(s.id);
                        }}
                        className="w-6 h-6 rounded text-[11px] text-ink-faint hover:bg-red/10 hover:text-red flex items-center justify-center"
                      >
                        🗑
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}

          {/* Séparateur */}
          <div className="border-t border-slate-100 my-3"></div>

          {/* Historique des quiz */}
          <button
            onClick={() => setShowQuizHistory(!showQuizHistory)}
            className="w-full text-left px-3 py-2 rounded-lg text-xs font-bold text-violet hover:bg-violet/5 transition-colors flex items-center gap-2"
          >
            <span>📊</span> Quiz complétés
            {quizResults?.length > 0 && (
              <span className="ml-auto bg-violet/10 text-violet-dark text-[10px] font-bold rounded-full px-2 py-0.5">
                {quizResults.length}
              </span>
            )}
          </button>

          {showQuizHistory && (
            <div className="mt-1 space-y-1">
              {!quizResults?.length ? (
                <p className="text-[11px] text-ink-faint text-center px-2 py-2">
                  Aucun quiz complété.
                </p>
              ) : (
                quizResults.map((qr, i) => (
                  <div
                    key={(qr.id || qr.session_id) + "-" + i}
                    onClick={() => {
                      afficherQuizResultat(qr);
                      setShowQuizHistory(false);
                      setMobileChatSidebarOpen(false);
                    }}
                    className="px-3 py-2 rounded-lg text-xs cursor-pointer hover:bg-slate-50 transition-colors border border-slate-50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={
                            qr.pourcentage >= 70
                              ? "text-green"
                              : qr.pourcentage >= 50
                              ? "text-amber"
                              : "text-red"
                          }
                        >
                          {qr.pourcentage >= 70
                            ? "🟢"
                            : qr.pourcentage >= 50
                            ? "🟡"
                            : "🔴"}
                        </span>
                        <span className="font-bold text-ink">
                          {qr.score}/{qr.total}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-violet">
                        {qr.pourcentage}%
                      </span>
                    </div>
                    <p className="text-[10px] text-ink-faint mt-0.5 truncate">
                      {qr.session_titre || "Session"} •{" "}
                      {new Date(qr.created_at).toLocaleDateString("fr-FR")}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Chat principal */}
        <div className="bg-white rounded-[16px] sm:rounded-[24px] shadow-lg overflow-hidden flex flex-col h-[calc(100vh-140px)] lg:h-[calc(100vh-120px)] min-h-[400px]">
          {/* Header */}
          <div className="bg-gradient-to-r from-violet to-sky text-white px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
              <button
                onClick={() => setMobileChatSidebarOpen(true)}
                className="lg:hidden w-8 h-8 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0"
              >
                ☰
              </button>
              <div className="w-9 h-9 sm:w-11 sm:h-11 bg-white/20 rounded-full flex items-center justify-center shadow-inner flex-shrink-0">
                <Mascot size={24} eyeColor="#fff" mouthColor="#fff" />
              </div>
              <div className="min-w-0">
                <p className="font-extrabold text-sm sm:text-base truncate">
                  Nova, ton tuteur IA
                </p>
                <p className="text-[10px] sm:text-xs opacity-90 font-semibold truncate">
                  Je me souviens de nos conversations
                </p>
              </div>
            </div>

            {mesFormations?.length > 0 && !sessionId && (
              <select
                value={formationId || ""}
                onChange={(e) => setFormationId(e.target.value || null)}
                className="bg-white/20 text-white text-[10px] sm:text-xs font-bold rounded-lg px-2 sm:px-3 py-1.5 outline-none border border-white/30 focus:border-white/50 max-w-[140px] sm:max-w-none truncate"
              >
                <option value="" className="text-ink">
                  Chat général
                </option>
                {mesFormations.map((f) => (
                  <option key={f.id} value={f.id} className="text-ink">
                    {f.titre}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Statut tuteur */}
          {formationId && !statutFormation?.pret && !sessionId && (
            <div className="bg-amber/10 text-amber text-[10px] sm:text-xs font-semibold px-4 sm:px-6 py-1.5 sm:py-2 text-center">
              Tuteur non activé pour cette formation
            </div>
          )}

          {/* Zone de messages */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-6 flex flex-col gap-3 sm:gap-4 bg-gradient-to-b from-cream to-white">
            {allMessages.length === 0 && !sending && (
              <div className="text-center text-ink-faint text-sm py-8 sm:py-12">
                <div className="text-4xl sm:text-5xl mb-3 sm:mb-4">👋</div>
                <p className="font-bold text-ink-soft text-sm sm:text-base">
                  Bonjour ! Comment puis-je t&apos;aider aujourd&apos;hui ?
                </p>
              </div>
            )}

            {allMessages.map((m, i) => (
              <div
                key={m.id || i}
                className={`flex items-end gap-2 sm:gap-3 max-w-[88%] sm:max-w-[82%] ${
                  m.role === "user"
                    ? "self-end flex-row-reverse"
                    : m.role === "system"
                    ? "self-center max-w-full sm:max-w-[82%]"
                    : "self-start"
                }`}
              >
                {m.role !== "system" && (
                  <div
                    className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex-shrink-0 flex items-center justify-center text-sm sm:text-base shadow-md ring-2 ring-white ${
                      m.role === "ai"
                        ? "bg-gradient-to-br from-violet to-purple-500"
                        : "bg-gradient-to-br from-ocean to-sky"
                    }`}
                  >
                    {m.role === "ai" ? "🤖" : "🦊"}
                  </div>
                )}

                <div className="flex flex-col gap-0.5 sm:gap-1 min-w-0">
                  {m.role !== "system" && (
                    <span
                      className={`text-[10px] sm:text-[11px] font-bold ml-1 ${
                        m.role === "ai" ? "text-violet" : "text-ocean"
                      }`}
                    >
                      {m.role === "ai" ? "Nova" : "Toi"}
                    </span>
                  )}

                  <div
                    className={`px-3.5 sm:px-5 py-2.5 sm:py-3.5 text-xs sm:text-sm font-semibold rounded-[16px] sm:rounded-[20px] whitespace-pre-wrap break-words ${
                      m.role === "system"
                        ? "bg-gradient-to-r from-violet/10 to-violet/5 text-violet-dark text-[11px] sm:text-xs text-center rounded-2xl shadow-sm"
                        : m.role === "user"
                        ? "bg-gradient-to-br from-ocean to-sky text-white rounded-br-sm shadow-lg"
                        : m.error
                        ? "bg-gradient-to-br from-red-50 to-red-100 text-red border border-red/20 rounded-bl-sm"
                        : "bg-white border border-gray-100 text-ink rounded-bl-sm shadow-md"
                    }`}
                  >
                    {m.text?.startsWith("📋 Résultat du quiz") ? (
                      <div className="space-y-0.5 text-left">
                        {m.text.split("\n").map((line, idx) => (
                          <p
                            key={idx}
                            className={
                              line.startsWith("✅")
                                ? "text-green-700"
                                : line.startsWith("❌")
                                ? "text-red-600"
                                : line.startsWith("📋")
                                ? "font-extrabold text-violet"
                                : line.startsWith("   💡")
                                ? "text-ink-faint italic text-[11px]"
                                : "text-ink"
                            }
                          >
                            {line || "\u00A0"}
                          </p>
                        ))}
                      </div>
                    ) : (
                      m.text
                    )}
                  </div>
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex items-end gap-3 self-start max-w-[82%]">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet to-purple-500 flex items-center justify-center text-base">
                  🤖
                </div>
                <div className="bg-white rounded-[20px] rounded-bl-sm shadow-md px-5 py-4 flex items-center gap-2">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-violet rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-violet rounded-full animate-bounce delay-150" />
                    <div className="w-2 h-2 bg-violet rounded-full animate-bounce delay-300" />
                  </div>
                  <span className="text-ink-faint font-semibold">
                    Nova réfléchit...
                  </span>
                </div>
              </div>
            )}

            {quizGenere && (
              <div className="self-center w-full max-w-md">
                <MiniQuizPreview
                  questions={quizGenere}
                  onClose={() => setQuizGenere(null)}
                  sessionId={sessionId}
                />
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Actions document */}
          {docUploade && (
            <div className="flex gap-2 flex-wrap px-6 pb-3 pt-1 border-t">
              <button
                onClick={resumerDocument}
                disabled={sending}
                className="bg-white border-2 border-ocean-light text-ocean-dark px-4 py-1.5 rounded-full text-xs font-bold hover:bg-ocean-light/10"
              >
                Résumer
              </button>
              <button
                onClick={genererQuizDocument}
                disabled={sending}
                className="bg-white border-2 border-violet/30 text-violet px-4 py-1.5 rounded-full text-xs font-bold hover:bg-violet/5"
              >
                Générer un quiz
              </button>
              <button
                onClick={() => setDocUploade(null)}
                className="text-ink-faint text-xs font-bold px-2 hover:text-ink"
              >
                Retirer
              </button>
            </div>
          )}

          {/* Input area */}
          <div className="flex items-center gap-2.5 px-5 py-4 border-t border-ocean-light/50 bg-white">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="w-11 h-11 rounded-full bg-cream text-ink-soft flex items-center justify-center hover:bg-slate-100 transition-colors"
            >
              {uploading ? "⏳" : "📎"}
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={(e) => handleUploadPDF(e.target.files?.[0])}
            />

            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) =>
                e.key === "Enter" &&
                !e.shiftKey &&
                (e.preventDefault(), sendMessage())
              }
              placeholder="Pose ta question à Nova..."
              className="flex-1 border-none bg-cream rounded-full px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet/30"
            />

            <button
              onClick={() => sendMessage()}
              disabled={sending || !input.trim()}
              className="w-11 h-11 rounded-full bg-ocean text-white flex items-center justify-center disabled:opacity-50 hover:bg-ocean/90 transition-colors"
            >
              ↑
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}