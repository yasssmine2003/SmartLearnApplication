import { useState } from "react";
import { useConversationsList } from "../hooks/useConversations";
import ChatWindow from "../components/ChatWindow";
export default function Messagerie() {
  const { data: conversations, isLoading } = useConversationsList();
  const [activeId, setActiveId] = useState(null);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-5 h-[calc(100vh-140px)]">
      {/* Liste des conversations */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden flex flex-col">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="font-extrabold text-ink">💬 Messagerie</h2>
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