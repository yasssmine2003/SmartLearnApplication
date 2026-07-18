import { useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";

import {
  useFormationDetail, usePublishFormation, useArchiveFormation,
  useAddModule, useAddCours,
} from "../hooks/useFormations";
import { useProgression, useEnroll, useCompleteCours } from "../hooks/useProgression";
import { useEligibiliteCertificat, useDownloadCertificat } from "../hooks/useCertificat";
import { useAuthStore } from "../store/authStore";
import ActiviteFormModal from "../components/ActiviteFormModal";
import RessourceUploadModal from "../components/RessourceUploadModal";
import RessourceCard from "../components/RessourceCard";
import { isValidUUID } from "../utils/isValidUUID";
import { useStartConversation } from "../hooks/useConversations";

const STATUT_STYLES = {
  brouillon: { bg: "bg-slate-100", text: "text-ink-soft", label: "Brouillon" },
  publiee: { bg: "bg-green/10", text: "text-green-dark", label: "Publiée" },
  archivee: { bg: "bg-red/10", text: "text-red", label: "Archivée" },
};

const ACTIVITE_ICONS = { quiz: "🧩", exercice: "💻", projet: "🚀", examen: "📝" };

export default function FormationDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const startConversation = useStartConversation();

  // ── TOUS les hooks ici, en haut, sans exception (Rules of Hooks) ──
  const { data: formation, isLoading } = useFormationDetail(id);
  const publishFormation = usePublishFormation(id);
  const archiveFormation = useArchiveFormation(id);
  const addModule = useAddModule(id);
  const addCours = useAddCours(id);

  const isApprenant = user?.role === "apprenant";
  const { data: progression, isLoading: progressionLoading } = useProgression(isApprenant ? id : null);
  const enroll = useEnroll(id);
  const completeCours = useCompleteCours(id);
  const { data: eligibilite } = useEligibiliteCertificat(isApprenant ? id : null);
  const downloadCertificat = useDownloadCertificat(formation?.titre);

  const [newModuleTitre, setNewModuleTitre] = useState("");
  const [coursForm, setCoursForm] = useState(null);
  const [activiteModalCoursId, setActiviteModalCoursId] = useState(null);
  const [ressourceModalCoursId, setRessourceModalCoursId] = useState(null);
  const [activeId, setActiveId] = useState(searchParams.get("conversation") || null);

  // ── Early returns APRÈS tous les hooks ──
  if (isLoading) return <div className="text-center py-16 text-ink-faint">Chargement...</div>;
  if (!formation) return <div className="text-center py-16 text-ink-faint">Formation introuvable.</div>;

  // ── Valeurs dérivées ──
  const canEdit =
    user?.role === "admin" || (user?.role === "formateur" && formation?.formateur_id === user.id);
  const statut = STATUT_STYLES[formation.statut];

  const submitModule = async (e) => {
    e.preventDefault();
    if (!newModuleTitre.trim()) return;
    await addModule.mutateAsync({ titre: newModuleTitre, ordre: formation.modules.length });
    setNewModuleTitre("");
  };

  return (
    <div className="max-w-4xl">
      {/* ... reste du JSX inchangé ... */}
      {/* (tout le contenu du return reste identique) */}
    </div>
  );
}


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