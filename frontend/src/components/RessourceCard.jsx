import { useState, useRef } from "react";
import { useAuthStore } from "../store/authStore";
import { ressourceService } from "../services/ressourceService";
import { useReplaceRessource, useDeleteRessource } from "../hooks/useRessources";

const TYPE_META = {
  pdf: { emoji: "📄", color: "red" },
  video: { emoji: "🎥", color: "violet" },
  image: { emoji: "🖼️", color: "green" },
  document: { emoji: "📁", color: "sky" },
  archive: { emoji: "🗜️", color: "amber" },
  lien: { emoji: "🔗", color: "sky" },
};

function formatSize(bytes) {
  if (!bytes) return null;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`;
  return `${(bytes / 1024 / 1024).toFixed(1)} Mo`;
}

export default function RessourceCard({ ressource, formationId, canEdit }) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const replaceRessource = useReplaceRessource(formationId);
  const deleteRessource = useDeleteRessource(formationId);
  const [showPreview, setShowPreview] = useState(false); // jamais ouvert par défaut, même pour vidéo/image
  const fileInputRef = useRef(null);

  const meta = TYPE_META[ressource.type];
  const downloadUrl = ressource.type !== "lien" ? ressourceService.downloadUrl(ressource.id, accessToken) : null;
  const canPreview = ressource.type === "video" || ressource.type === "image";

  const handleReplace = async (file) => {
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    await replaceRessource.mutateAsync({ ressourceId: ressource.id, formData });
  };

  return (
    <div className="border border-slate-100 rounded-xl p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`w-9 h-9 rounded-xl bg-${meta.color}/10 flex items-center justify-center text-lg flex-shrink-0`}>
            {meta.emoji}
          </div>
          <div className="min-w-0">
            <div className="font-bold text-sm text-ink truncate">{ressource.titre}</div>
            <div className="text-xs text-ink-faint flex gap-2 flex-wrap">
              {ressource.nom_fichier_original && <span className="truncate">{ressource.nom_fichier_original}</span>}
              {ressource.taille_octets && <span>· {formatSize(ressource.taille_octets)}</span>}
              <span>· {new Date(ressource.created_at).toLocaleDateString("fr-FR")}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-1 flex-shrink-0">
          {canPreview && (
            <button onClick={() => setShowPreview((s) => !s)} className="text-xs font-bold text-ink-faint px-2">
              {showPreview ? "Masquer" : "Aperçu"}
            </button>
          )}
          {ressource.type === "lien" ? (
            <a href={ressource.url} target="_blank" rel="noreferrer" className="text-xs font-bold text-sky px-2">
              🔗 Ouvrir
            </a>
          ) : (
            <a href={downloadUrl} target="_blank" rel="noreferrer" className="text-xs font-bold text-sky px-2">
              ⬇️ Télécharger
            </a>
          )}
          {canEdit && ressource.type !== "lien" && (
            <>
              <input ref={fileInputRef} type="file" className="hidden" onChange={(e) => handleReplace(e.target.files?.[0])} />
              <button onClick={() => fileInputRef.current?.click()} className="text-xs font-bold text-amber px-2">
                🔄
              </button>
            </>
          )}
          {canEdit && (
            <button onClick={() => deleteRessource.mutate(ressource.id)} className="text-xs font-bold text-red px-2">
              🗑️
            </button>
          )}
        </div>
      </div>

      {showPreview && ressource.type === "video" && (
        <video controls preload="none" className="w-full rounded-lg mt-3 bg-black" style={{ maxHeight: 280 }}>
          <source src={downloadUrl} type={ressource.mime_type || "video/mp4"} />
        </video>
      )}

      {showPreview && ressource.type === "image" && (
        <img src={downloadUrl} alt={ressource.titre} className="w-full rounded-lg mt-3 object-contain" style={{ maxHeight: 280 }} />
      )}
    </div>
  );
}