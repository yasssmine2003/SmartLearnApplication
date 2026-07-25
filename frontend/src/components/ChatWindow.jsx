import { useState, useEffect, useRef } from "react";
import { useMessages, useSendMessage, useSendFile, useSendZoom } from "../hooks/useConversations";
import { useAuthStore } from "../store/authStore";
import { conversationService } from "../services/conversationService";

function formatSize(bytes) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`;
  return `${(bytes / 1024 / 1024).toFixed(1)} Mo`;
}

export default function ChatWindow({ conversationId }) {
  const currentUser = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const { data: messages, isLoading } = useMessages(conversationId);
  const sendMessage = useSendMessage(conversationId);
  const sendFile = useSendFile(conversationId);
  const sendZoom = useSendZoom(conversationId);

  const [input, setInput] = useState("");
  const [uploadProgress, setUploadProgress] = useState(null);
  const [showZoomModal, setShowZoomModal] = useState(false);
  const [zoomUrl, setZoomUrl] = useState("");
  const endRef = useRef(null);
  const fileInputRef = useRef(null);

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

  const handleFile = async (file) => {
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    await sendFile.mutateAsync({ formData, onProgress: setUploadProgress });
    setUploadProgress(null);
  };

  const submitZoom = async (e) => {
    e.preventDefault();
    if (!zoomUrl.trim()) return;
    await sendZoom.mutateAsync(zoomUrl.trim());
    setZoomUrl("");
    setShowZoomModal(false);
  };

  return (
    <div className="h-full flex flex-col relative">
      <div className="flex-1 overflow-y-auto p-5 space-y-3">
        {isLoading ? (
          <div className="text-center text-ink-faint text-sm">Chargement...</div>
        ) : !messages?.length ? (
          <div className="text-center text-ink-faint text-sm py-10">
            Aucun message. Dis bonjour ! 👋
          </div>
        ) : (
          messages.map((m) => {
            const isMine = m.sender_id === currentUser?.id;
            const initiale = m.sender_nom?.charAt(0).toUpperCase() || "?";
            return (
              <div key={m.id} className={`flex items-end gap-3 ${isMine ? "justify-end" : "justify-start"}`}>
                {!isMine && (
                  <div className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-bold text-white shadow-md ring-2 ring-white bg-gradient-to-br from-violet to-purple-500">
                    {initiale}
                  </div>
                )}
                {isMine && (
                  <div className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-bold text-white shadow-md ring-2 ring-white bg-gradient-to-br from-ocean to-sky">
                    {initiale}
                  </div>
                )}
                <div className="flex flex-col gap-1 max-w-[72%]">
                  {!isMine && (
                    <span className="text-[11px] font-bold text-violet ml-1">{m.sender_nom || "Utilisateur"}</span>
                  )}
                  {isMine && (
                    <span className="text-[11px] font-bold text-ocean ml-1 text-right">{m.sender_nom || "Moi"}</span>
                  )}
                  <div
                    className={`rounded-[20px] px-5 py-3 text-sm font-semibold leading-relaxed ${
                      isMine
                        ? "bg-gradient-to-br from-ocean to-sky text-white rounded-br-sm shadow-lg shadow-ocean/20"
                        : "bg-white text-ink rounded-bl-sm shadow-md border border-gray-100"
                    }`}
                  >
                    {m.type === "image" && (
                      <a href={conversationService.downloadUrl(m.id, accessToken)} target="_blank" rel="noreferrer">
                        <img
                          src={conversationService.downloadUrl(m.id, accessToken)}
                          alt={m.fichier_nom}
                          className="rounded-lg max-w-full max-h-52 object-contain mb-2"
                        />
                      </a>
                    )}

                    {m.type === "fichier" && (
                      <a
                        href={conversationService.downloadUrl(m.id, accessToken)}
                        target="_blank"
                        rel="noreferrer"
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${
                          isMine ? "bg-white/15" : "bg-ocean-light/50"
                        }`}
                      >
                        <span className="text-xl">📄</span>
                        <div className="min-w-0">
                          <div className="font-semibold text-xs truncate">{m.fichier_nom}</div>
                          <div className={`text-[10px] ${isMine ? "text-white/70" : "text-ink-faint"}`}>
                            {formatSize(m.fichier_taille)}
                          </div>
                        </div>
                      </a>
                    )}

                    {m.type === "zoom" && (
                      <div className={`rounded-xl px-3 py-3 ${isMine ? "bg-white/15" : "bg-violet/5"}`}>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-lg">🎥</span>
                          <span className="font-bold text-xs">Appel vidéo lancé</span>
                        </div>
                        <a
                          href={m.contenu}
                          target="_blank"
                          rel="noreferrer"
                          className={`block text-center rounded-lg py-2 text-xs font-bold ${
                            isMine ? "bg-white text-ocean" : "bg-gradient-to-r from-ocean to-sky text-white"
                          } shadow-sm`}
                        >
                          Rejoindre l'appel →
                        </a>
                      </div>
                    )}

                    {m.type === "texte" && <span className="leading-relaxed">{m.contenu}</span>}

                    <div className={`text-[10px] mt-1.5 ${isMine ? "text-white/70" : "text-ink-faint"}`}>
                      {new Date(m.envoye_le).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>

      {uploadProgress !== null && (
        <div className="px-5 pb-2">
          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-ocean rounded-full transition-all" style={{ width: `${uploadProgress}%` }} />
          </div>
        </div>
      )}

      <form onSubmit={submit} className="flex gap-2.5 p-4 border-t border-ocean-light/30 items-center bg-white">
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".jpg,.jpeg,.png,.gif,.webp,.pdf,.doc,.docx,.txt"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-10 h-10 rounded-full bg-cream text-ink-soft flex items-center justify-center flex-shrink-0 hover:bg-ocean-light transition shadow-sm"
          title="Joindre un fichier"
        >
          📎
        </button>
        <button
          type="button"
          onClick={() => setShowZoomModal(true)}
          className="w-10 h-10 rounded-full bg-lav-light text-violet flex items-center justify-center flex-shrink-0 hover:bg-lav-light/70 transition shadow-sm"
          title="Lancer un appel Zoom"
        >
          🎥
        </button>

        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Écris ton message..."
          className="flex-1 bg-cream border-2 border-transparent focus:border-ocean rounded-full px-5 py-3 text-sm outline-none placeholder:text-ink-faint/60"
        />
        <button
          type="submit"
          disabled={!input.trim() || sendMessage.isPending}
          className="bg-gradient-to-r from-ocean to-sky text-white rounded-full px-6 py-3 font-bold text-sm disabled:opacity-50 flex-shrink-0 shadow-md shadow-ocean/20 hover:shadow-lg transition"
        >
          Envoyer ➤
        </button>
      </form>

      {showZoomModal && (
        <div className="absolute inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-80 shadow-xl">
            <h3 className="font-extrabold text-ink mb-3">🎥 Lancer un appel</h3>
            <form onSubmit={submitZoom} className="space-y-3">
              <input
                value={zoomUrl}
                onChange={(e) => setZoomUrl(e.target.value)}
                placeholder="Colle le lien Zoom/Meet ici..."
                className="w-full border-2 border-slate-200 focus:border-violet rounded-xl px-3.5 py-2.5 text-sm outline-none"
                autoFocus
              />
              <div className="flex gap-2">
                <button type="submit" className="flex-1 bg-violet text-white rounded-xl py-2 font-bold text-sm">
                  Partager le lien
                </button>
                <button
                  type="button"
                  onClick={() => setShowZoomModal(false)}
                  className="text-ink-faint text-sm font-bold px-3"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
