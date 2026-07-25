import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useMesFormations } from "../hooks/useProgression";
import {
  useTuteurStatus,
  useSessions,
  useSessionMessages,
  useCreateSession,
  useSendSessionMessage,
} from "../hooks/useTuteurIA";
import { tuteurIAService } from "../services/tuteurIAService";

import Mascot from "../components/Mascot";
import MiniQuizPreview from "../components/MiniQuizPreview";

// Suggestions prédéfinies
const SUGGESTIONS = [
  "Explique-moi ce module",
  "Quels sont les points clés ?",
  "Fais-moi un quiz rapide",
  "Aide-moi à réviser",
];

export default function AITutor() {
  const [searchParams] = useSearchParams();
  const { data: mesFormations } = useMesFormations();
  const { data: sessions } = useSessions();

  // États principaux
  const [formationId, setFormationId] = useState(searchParams.get("formation") || null);
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]); // messages persistés + temporaires
  const [docUploade, setDocUploade] = useState(null);
  const [quizGenere, setQuizGenere] = useState(null);

  // États UI
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fileInputRef = useRef(null);
  const endRef = useRef(null);

  // Hooks React Query
  const { data: statutFormation } = useTuteurStatus(formationId);
  const { data: sessionMessages } = useSessionMessages(sessionId);
  const createSession = useCreateSession();
  const sendSessionMessage = useSendSessionMessage();

  // ==================== SYNCHRONISATION MESSAGES ====================
  useEffect(() => {
    if (sessionMessages) {
      const formatted = sessionMessages.map((m) => ({
        id: m.id,
        role: m.role === "assistant" ? "ai" : "user",
        text: m.contenu,
      }));
      setMessages(formatted);
    } else {
      setMessages([]);
    }
  }, [sessionMessages]);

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
  }, []);

  const ouvrirSession = useCallback((id) => {
    setSessionId(id);
    setDocUploade(null);
    setQuizGenere(null);
  }, []);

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
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "Impossible de lire ce PDF.", error: true },
      ]);
    } finally {
      setUploading(false);
    }
  };

  // Envoi message principal
  const sendMessage = useCallback(async (text = input) => {
    if (!text?.trim() || sending) return;

    const userMessage = text.trim();
    setInput("");
    setSending(true);

    // Ajout optimiste du message utilisateur
    setMessages((prev) => [...prev, { role: "user", text: userMessage }]);

    try {
      let activeSessionId = sessionId;

      if (!activeSessionId) {
        const res = await createSession.mutateAsync(formationId);
        activeSessionId = res.data.id;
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
      const errorMsg = err.response?.data?.detail || "Une erreur est survenue.";
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: errorMsg, error: true },
      ]);
    } finally {
      setSending(false);
    }
  }, [input, sending, sessionId, formationId, docUploade, createSession, sendSessionMessage]);

  // Résumé document
  const resumerDocument = useCallback(async () => {
    if (!docUploade || sending) return;

    setMessages((prev) => [...prev, { role: "user", text: `Résume ${docUploade.nom}` }]);
    setSending(true);

    try {
      const res = await tuteurIAService.resumerTexte(docUploade.texte);
      setMessages((prev) => [...prev, { role: "ai", text: res.data.resume }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "Erreur lors du résumé.", error: true },
      ]);
    } finally {
      setSending(false);
    }
  }, [docUploade, sending]);

  // Génération quiz
  const genererQuizDocument = useCallback(async () => {
    if (!docUploade || sending) return;

    setMessages((prev) => [...prev, { role: "user", text: "Génère un quiz sur ce document" }]);
    setSending(true);

    try {
      const res = await tuteurIAService.genererQuizTexte(docUploade.texte, 5);
      setQuizGenere(res.data);
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: `${res.data.length} questions générées !` },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "Erreur lors de la génération du quiz.", error: true },
      ]);
    } finally {
      setSending(false);
    }
  }, [docUploade, sending]);

  // ==================== RENDU ====================
  const allMessages = useMemo(() => messages, [messages]);

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-4">
        {/* Sidebar */}
        <div className="bg-white rounded-2xl border border-slate-100 p-3 h-[680px] overflow-y-auto">
          <button
            onClick={nouvelleConversation}
            className="w-full bg-violet/10 text-violet font-bold text-xs rounded-xl py-2.5 mb-3 hover:bg-violet/20 transition-colors"
          >
            + Nouvelle conversation
          </button>

          {!sessions?.length ? (
            <p className="text-[11px] text-ink-faint text-center px-2 mt-4">
              Aucune conversation.
            </p>
          ) : (
            sessions.map((s) => (
              <button
                key={s.id}
                onClick={() => ouvrirSession(s.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-xs mb-1 truncate transition-colors ${
                  sessionId === s.id
                    ? "bg-sky/10 text-sky-dark font-bold"
                    : "text-ink-soft hover:bg-slate-50"
                }`}
              >
                {s.titre || "Nouvelle discussion"}
              </button>
            ))
          )}
        </div>

        {/* Chat principal */}
        <div className="bg-white rounded-[24px] shadow-lg overflow-hidden flex flex-col h-[680px]">
          {/* Header */}
          <div className="bg-gradient-to-r from-violet to-sky text-white px-6 py-4 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 bg-white/20 rounded-full flex items-center justify-center shadow-inner">
                <Mascot size={30} eyeColor="#fff" mouthColor="#fff" />
              </div>
              <div>
                <p className="font-extrabold">Nova, ton tuteur IA</p>
                <p className="text-xs opacity-90 font-semibold">
                  Je me souviens de nos conversations
                </p>
              </div>
            </div>

            {mesFormations?.length > 0 && !sessionId && (
              <select
                value={formationId || ""}
                onChange={(e) => setFormationId(e.target.value || null)}
                className="bg-white/20 text-white text-xs font-bold rounded-lg px-3 py-1.5 outline-none border border-white/30 focus:border-white/50"
              >
                <option value="" className="text-ink">Chat général</option>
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
            <div className="bg-amber/10 text-amber text-xs font-semibold px-6 py-2 text-center">
              Tuteur non activé pour cette formation
            </div>
          )}

          {/* Zone de messages */}
          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4 bg-gradient-to-b from-cream to-white">
            {allMessages.length === 0 && !sending && (
              <div className="text-center text-ink-faint text-sm py-12">
                <div className="text-5xl mb-4">👋</div>
                <p className="font-bold text-ink-soft">Bonjour ! Comment puis-je t'aider aujourd'hui ?</p>
              </div>
            )}

            {allMessages.map((m, i) => (
              <div
                key={m.id || i}
                className={`flex items-end gap-3 max-w-[82%] ${
                  m.role === "user"
                    ? "self-end flex-row-reverse"
                    : m.role === "system"
                    ? "self-center"
                    : "self-start"
                }`}
              >
                {m.role !== "system" && (
                  <div
                    className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center text-base shadow-md ring-2 ring-white ${
                      m.role === "ai"
                        ? "bg-gradient-to-br from-violet to-purple-500"
                        : "bg-gradient-to-br from-ocean to-sky"
                    }`}
                  >
                    {m.role === "ai" ? "🤖" : "🦊"}
                  </div>
                )}

                <div className="flex flex-col gap-1">
                  {m.role !== "system" && (
                    <span
                      className={`text-[11px] font-bold ml-1 ${
                        m.role === "ai" ? "text-violet" : "text-ocean"
                      }`}
                    >
                      {m.role === "ai" ? "Nova" : "Toi"}
                    </span>
                  )}

                  <div
                    className={`px-5 py-3.5 text-sm font-semibold rounded-[20px] ${
                      m.role === "system"
                        ? "bg-gradient-to-r from-violet/10 to-violet/5 text-violet-dark text-xs text-center rounded-2xl shadow-sm"
                        : m.role === "user"
                        ? "bg-gradient-to-br from-ocean to-sky text-white rounded-br-sm shadow-lg"
                        : m.error
                        ? "bg-gradient-to-br from-red-50 to-red-100 text-red border border-red/20 rounded-bl-sm"
                        : "bg-white border border-gray-100 text-ink rounded-bl-sm shadow-md"
                    }`}
                  >
                    {m.text}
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
                  <span className="text-ink-faint font-semibold">Nova réfléchit...</span>
                </div>
              </div>
            )}

            {quizGenere && (
              <div className="self-center w-full max-w-md">
                <MiniQuizPreview
                  questions={quizGenere}
                  onClose={() => setQuizGenere(null)}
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

          {/* Suggestions */}
          <div className="flex gap-2.5 flex-wrap px-6 pb-3">
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => sendMessage(suggestion)}
                disabled={sending}
                className="bg-white border-2 border-ocean-light text-ocean-dark px-4 py-2 rounded-full text-sm font-bold hover:bg-ocean-light/10 transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>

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
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), sendMessage())}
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