import { useState, useRef } from "react";
import { useUploadRessource, useCreateLienRessource } from "../hooks/useRessources";

const TYPES = [
  { value: "pdf", emoji: "📄", label: "PDF", ext: ".pdf", maxMb: 20 },
  { value: "video", emoji: "🎥", label: "Vidéo", ext: ".mp4, .webm, .mov", maxMb: 500 },
  { value: "image", emoji: "🖼️", label: "Image", ext: ".jpg, .png, .gif, .webp", maxMb: 5 },
  { value: "document", emoji: "📁", label: "Document", ext: ".doc, .docx, .ppt, .pptx, .xls, .xlsx", maxMb: 20 },
  { value: "archive", emoji: "🗜️", label: "Archive ZIP", ext: ".zip", maxMb: 100 },
  { value: "lien", emoji: "🔗", label: "Lien externe", ext: null, maxMb: null },
];

export default function RessourceUploadModal({ coursId, formationId, onClose }) {
  const [type, setType] = useState("pdf");
  const [titre, setTitre] = useState("");
  const [file, setFile] = useState(null);
  const [url, setUrl] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const uploadRessource = useUploadRessource(formationId);
  const createLien = useCreateLienRessource(formationId);
  const isLien = type === "lien";
  const isSubmitting = uploadRessource.isPending || createLien.isPending;
  const currentType = TYPES.find((t) => t.value === type);

  const handleFile = (f) => {
    setError(null);
    if (!f) return;
    const maxBytes = currentType.maxMb * 1024 * 1024;
    if (f.size > maxBytes) {
      setError(`Fichier trop volumineux (max ${currentType.maxMb} Mo pour ce type).`);
      return;
    }
    setFile(f);
    if (!titre) setTitre(f.name.replace(/\.[^/.]+$/, ""));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (isLien) {
        if (!titre.trim() || !url.trim()) return;
        await createLien.mutateAsync({ coursId, payload: { titre, url } });
      } else {
        if (!titre.trim() || !file) return;
        const formData = new FormData();
        formData.append("titre", titre);
        formData.append("type", type);
        formData.append("file", file);
        await uploadRessource.mutateAsync({ coursId, formData, onProgress: setProgress });
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.detail || "Erreur lors de l'ajout de la ressource.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">
        <div className="flex justify-between items-center mb-5">
          <h2 className="font-extrabold text-lg text-ink">Ajouter une ressource</h2>
          <button onClick={onClose} className="text-ink-faint hover:text-ink text-xl">✕</button>
        </div>

        {/* Sélecteur de type */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
          {TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => { setType(t.value); setFile(null); setError(null); }}
              className={`rounded-xl p-2.5 text-center border-2 transition ${
                type === t.value ? "border-sky bg-sky/5" : "border-slate-100"
              }`}
            >
              <div className="text-xl">{t.emoji}</div>
              <div className="text-[11px] font-bold text-ink mt-0.5">{t.label}</div>
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-3.5">
          <input
            value={titre}
            onChange={(e) => setTitre(e.target.value)}
            placeholder="Titre de la ressource"
            className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-2.5 text-sm outline-none"
          />

          {isLien ? (
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-2.5 text-sm outline-none"
            />
          ) : (
            <div
              onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                handleFile(e.dataTransfer.files?.[0]);
              }}
              onClick={() => inputRef.current?.click()}
              className={`rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer transition ${
                dragActive ? "border-sky bg-sky/5" : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <input
                ref={inputRef}
                type="file"
                accept={currentType.ext}
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
              {file ? (
                <div>
                  <div className="text-2xl mb-1">{currentType.emoji}</div>
                  <div className="font-bold text-sm text-ink">{file.name}</div>
                  <div className="text-xs text-ink-faint mt-0.5">{(file.size / 1024 / 1024).toFixed(2)} Mo</div>
                </div>
              ) : (
                <div>
                  <div className="text-2xl mb-1">📤</div>
                  <div className="text-sm font-semibold text-ink-soft">
                    Glisse un fichier ici, ou clique pour parcourir
                  </div>
                  <div className="text-xs text-ink-faint mt-1">
                    {currentType.ext} · max {currentType.maxMb} Mo
                  </div>
                </div>
              )}
            </div>
          )}

          {isSubmitting && !isLien && (
            <div>
              <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky to-violet rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="text-xs text-ink-soft font-semibold mt-1 text-center">{progress}%</div>
            </div>
          )}

          {error && <p className="text-red text-sm text-center">{error}</p>}

          <button
            type="submit"
            disabled={isSubmitting || (!isLien && !file) || !titre.trim()}
            className="w-full bg-gradient-to-br from-sky to-violet text-white rounded-xl py-2.5 font-extrabold text-sm disabled:opacity-50"
          >
            {isSubmitting ? `Envoi... ${!isLien ? progress + "%" : ""}` : "Ajouter la ressource"}
          </button>
        </form>
      </div>
    </div>
  );
}
