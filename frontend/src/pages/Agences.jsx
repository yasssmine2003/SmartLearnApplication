import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAgences, useDeleteAgence } from "../hooks/useAgences";
import PageHeader from "../components/PageHeader";
import AgenceFormModal from "../components/AgenceFormModal";

export default function Agences() {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const { data, isLoading } = useAgences();
  const deleteAgence = useDeleteAgence();
  const navigate = useNavigate();

  return (
    <div>
      <PageHeader
        title="🏢 Agences CNIPE"
        subtitle="Gère les agences réparties sur le territoire"
        backTo="/dashboard"
        backLabel="Tableau de bord"
        actions={
          <button
            onClick={() => { setEditing(null); setShowModal(true); }}
            className="bg-gradient-to-br from-sky to-violet text-white rounded-xl px-5 py-2.5 font-extrabold text-sm shadow-sm"
          >
            + Nouvelle agence
          </button>
        }
      />

      {isLoading ? (
        <div className="text-center py-16 text-ink-faint">Chargement...</div>
      ) : data?.length === 0 ? (
        <div className="text-center py-16 text-ink-faint">Aucune agence pour le moment.</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.map((a) => (
            <div key={a.id} className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition">
              <div className="flex items-start justify-between mb-3">
                <div className="bg-sky/10 rounded-2xl w-12 h-12 flex items-center justify-center text-2xl">🏢</div>
                <div className="flex gap-1.5">
                  <button onClick={() => { setEditing(a); setShowModal(true); }} className="text-ink-faint hover:text-sky p-1.5 text-sm">✏️</button>
                  <button onClick={() => deleteAgence.mutate(a.id)} className="text-ink-faint hover:text-red p-1.5 text-sm">🗑️</button>
                </div>
              </div>
              <div className="font-extrabold text-ink mb-1">{a.nom}</div>
              <div className="text-sm text-ink-soft mb-1">📍 {a.ville}</div>
              {a.telephone && <div className="text-xs text-ink-faint mb-3">☎️ {a.telephone}</div>}
              <button
                onClick={() => navigate(`/agences/${a.id}`)}
                className="w-full mt-2 bg-sky/10 text-sky-dark rounded-full py-2 font-bold text-sm hover:bg-sky/20 transition"
              >
                Voir les statistiques →
              </button>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <AgenceFormModal agence={editing} onClose={() => setShowModal(false)} />
      )}
    </div>
  );
}