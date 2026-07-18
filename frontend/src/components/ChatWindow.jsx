import { useState, useEffect, useRef } from "react";
import { useMessages, useSendMessage } from "../hooks/useConversations";
import { useAuthStore } from "../store/authStore";

export default function ChatWindow({ conversationId }) {
  const currentUser = useAuthStore((state) => state.user);
  const { data: messages, isLoading } = useMessages(conversationId);
  const sendMessage = useSendMessage(conversationId);
  const [input, setInput] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const submit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const text = input;
    setInput("");
    await sendMessage.mutateAsync(text);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto p-5 space-y-3">
        {isLoading ? (
          <div className="text-center text-ink-faint text-sm">Chargement...</div>
        ) : (
          messages?.map((m) => {
            const isMine = m.sender_id === currentUser?.id;
            return (
              <div key={m.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[70%] rounded-2xl px-4 py-2.5 text-sm ${
                    isMine
                      ? "bg-sky text-white rounded-tr-md"
                      : "bg-slate-100 text-ink rounded-tl-md"
                  }`}
                >
                  {m.contenu}
                  <div className={`text-[10px] mt-1 ${isMine ? "text-white/70" : "text-ink-faint"}`}>
                    {new Date(m.envoye_le).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={submit} className="flex gap-2 p-4 border-t border-slate-100">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Écris ton message..."
          className="flex-1 border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-2.5 text-sm outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim() || sendMessage.isPending}
          className="bg-sky text-white rounded-xl px-5 font-bold text-sm disabled:opacity-50"
        >
          Envoyer
        </button>
      </form>
    </div>
  );
}