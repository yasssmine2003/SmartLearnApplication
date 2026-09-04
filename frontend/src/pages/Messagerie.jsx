import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useConversationsList, useStartConversation } from "../hooks/useConversations";
import { useMesFormations } from "../hooks/useProgression";
import { useAuthStore } from "../store/authStore";
import PageHeader from "../components/PageHeader";
import ChatWindow from "../components/ChatWindow";

export default function Messagerie() {
  const [searchParams] = useSearchParams();
  const user = useAuthStore((state) => state.user);
  const { data: conversations, isLoading } = useConversationsList();
  const [activeId, setActiveId] = useState(searchParams.get("conversation") || null);

  const { data: mesFormations } = useMesFormations();
  const startConversation = useStartConversation();
  const [showNewConv, setShowNewConv] = useState(false);

  const handleStart = async (formationId) => {
    const res = await startConversation.mutateAsync(formationId);
    setActiveId(res.data.id);
    setShowNewConv(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-5 min-h-[calc(100dvh-9rem)] lg:h-[calc(100vh-140px)]">
      {/* Liste des conversations */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden flex flex-col">
        <div className="px-5 py-4 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-ink">💬 Messagerie</h2>
          </div>

          {user?.role === "apprenant" && (
            <div className="relative mt-1.5">
              <button
                onClick={() => setShowNewConv((s) => !s)}
                className="text-xs font-bold text-sky"
              >
                + Nouvelle conversation
              </button>
              {showNewConv && (
                <div className="absolute left-0 top-6 w-64 bg-white rounded-xl shadow-lg border border-slate-100 z-50 max-h-60 overflow-y-auto">
                  {!mesFormations?.length ? (
                    <div className="p-3 text-xs text-ink-faint">Aucune formation suivie.</div>
                  ) : (
                    mesFormations.map((f) => (
                      <button
                        key={f.id}
                        onClick={() => handleStart(f.id)}
                        disabled={startConversation.isPending}
                        className="w-full text-left px-3.5 py-2.5 text-sm hover:bg-slate-50 border-b border-slate-50 last:border-0 disabled:opacity-50"
                      >
                        {f.titre}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {user?.role === "formateur" && (
            <p className="text-xs text-ink-faint mt-1.5">
              Démarre une discussion depuis « Mes apprenants »
            </p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="p-6 text-center text-ink-faint text-sm">Chargement...</div>
          ) : !conversations?.length ? (
            <div className="p-6 text-center text-ink-faint text-sm">
              Aucune conversation pour le moment.
            </div>
          ) : (
            conversations.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveId(c.id)}
                className={`w-full text-left px-5 py-3.5 border-b border-slate-50 transition ${
                  activeId === c.id ? "bg-sky/5" : "hover:bg-slate-50"
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-sm text-ink truncate">{c.autre_participant_nom}</span>
                  {c.non_lus > 0 && (
                    <span className="bg-red text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                      {c.non_lus}
                    </span>
                  )}
                </div>
                <div className="text-xs text-ink-faint mb-1">{c.formation_titre}</div>
                {c.dernier_message && (
                  <div className="text-xs text-ink-soft truncate">{c.dernier_message}</div>
                )}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Fenêtre de chat */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        {activeId ? (
          <ChatWindow conversationId={activeId} />
        ) : (
          <div className="h-full flex items-center justify-center text-ink-faint text-sm">
            Sélectionne une conversation pour commencer à discuter.
          </div>
        )}
      </div>
    </div>
  );
}
