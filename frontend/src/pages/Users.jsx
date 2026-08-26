import { useState } from "react";
import { Search, Plus, Pencil, Trash2 } from "lucide-react";
import { useUsers, useDeleteUser } from "../hooks/useUsers";
import { useAuthStore } from "../store/authStore";
import PageHeader from "../components/PageHeader";
import UserFormModal from "../components/UserFormModal";

const ROLE_STYLES = {
  admin: "bg-violet/10 text-violet-dark",
  responsable: "bg-sky/10 text-sky-dark",
  formateur: "bg-green/10 text-green-dark",
  apprenant: "bg-amber/10 text-amber",
};

const ROLE_LABELS = {
  admin: "Administrateur",
  responsable: "Responsable",
  formateur: "Formateur",
  apprenant: "Apprenant",
};

export default function Users() {
  const currentUser = useAuthStore((state) => state.user);
  const canManage = currentUser?.role === "admin";

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [skip, setSkip] = useState(0);
  const [modalUser, setModalUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const limit = 10;

  const { data, isLoading } = useUsers({ search: search || undefined, role: role || undefined, skip, limit });
  const deleteUser = useDeleteUser();

  const totalPages = data ? Math.ceil(data.total / limit) : 0;
  const currentPage = skip / limit + 1;

  return (
    <div>
      <PageHeader
        title="👥 Utilisateurs"
        subtitle={canManage ? "Gérez les comptes du CNIPE" : "Consultez les comptes de votre agence"}
        backTo="/dashboard"
        backLabel="Tableau de bord"
        actions={
          canManage && (
            <button
              onClick={() => { setModalUser(null); setShowModal(true); }}
              className="flex items-center gap-2 bg-gradient-to-br from-sky to-violet text-white px-5 py-2.5 rounded-xl font-extrabold text-sm shadow-sm transition hover:shadow-md"
            >
              <Plus size={18} /> Nouvel utilisateur
            </button>
          )
        }
      />

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" size={18} />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setSkip(0); }}
            placeholder="Rechercher par nom ou email..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-slate-200 bg-white focus:border-sky outline-none text-sm"
          />
        </div>
        <select
          value={role}
          onChange={(e) => { setRole(e.target.value); setSkip(0); }}
          className="px-4 py-2.5 rounded-xl border-2 border-slate-200 bg-white focus:border-sky outline-none text-sm"
        >
          <option value="">Tous les rôles</option>
          <option value="admin">Administrateur</option>
          <option value="responsable">Responsable</option>
          <option value="formateur">Formateur</option>
          <option value="apprenant">Apprenant</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {isLoading ? (
          <div className="p-10 text-center text-ink-faint">Chargement...</div>
        ) : data?.items.length === 0 ? (
          <div className="p-10 text-center text-ink-faint">Aucun utilisateur trouvé.</div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-ink-faint text-xs uppercase tracking-wider font-extrabold">
              <tr>
                <th className="px-6 py-3">Utilisateur</th>
                <th className="px-6 py-3">Rôle</th>
                <th className="px-6 py-3">Présence</th>
                <th className="px-6 py-3">Compte</th>
                {canManage && <th className="px-6 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.items.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky to-violet flex items-center justify-center text-white text-sm font-bold">
                      {u.full_name?.charAt(0) || "👤"}
                    </div>
                    <div>
                      <div className="font-bold text-sm text-ink">{u.full_name}</div>
                      <div className="text-xs text-ink-faint">{u.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${u.is_online ? "bg-green/10 text-green-dark" : "bg-slate-100 text-ink-faint"}`}>
                      <span className={`inline-block w-2 h-2 rounded-full mr-1 ${u.is_online ? "bg-green" : "bg-slate-400"}`} />
                      {u.is_online ? "En ligne" : u.last_login_at ? `Hors ligne · ${new Date(u.last_login_at).toLocaleString("fr-FR")}` : "Jamais connecté"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${ROLE_STYLES[u.role]}`}>
                      {ROLE_LABELS[u.role] || u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${u.is_active ? "bg-green/10 text-green-dark" : "bg-slate-100 text-ink-faint"}`}>
                      {u.is_active ? "Actif" : "Désactivé"}
                    </span>
                  </td>
                  {canManage && (
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => { setModalUser(u); setShowModal(true); }}
                          className="p-2 rounded-lg hover:bg-sky/10 text-sky transition"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => deleteUser.mutate(u.id)}
                          className="p-2 rounded-lg hover:bg-red/10 text-red transition"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-6">
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              onClick={() => setSkip(i * limit)}
              className={`w-9 h-9 rounded-lg font-bold text-sm transition ${
                currentPage === i + 1
                  ? "bg-gradient-to-br from-sky to-violet text-white shadow-sm"
                  : "bg-white border-2 border-slate-200 text-ink-soft hover:border-sky"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}

      {canManage && showModal && (
        <UserFormModal user={modalUser} onClose={() => setShowModal(false)} />
      )}
    </div>
  );
}
