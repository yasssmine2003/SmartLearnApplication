import { useState } from "react";
import { Search, Plus, Pencil, Trash2, UserRound } from "lucide-react";
import { useUsers, useDeleteUser } from "../hooks/useUsers";
import { useAuthStore } from "../store/authStore";
import UserFormModal from "../components/UserFormModal";

const ROLE_STYLES = {
  admin: "bg-purple-100 text-purple-700",
  responsable: "bg-blue-100 text-blue-700",
  formateur: "bg-emerald-100 text-emerald-700",
  apprenant: "bg-amber-100 text-amber-700",
};

export default function Users() {
  const currentUser = useAuthStore((state) => state.user);
  // Seul un Admin peut créer/modifier/supprimer un utilisateur.
  // Un Responsable ne fait que consulter la liste (déjà scopée à son agence côté backend, Sprint 3).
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
    <div className="min-h-screen bg-gray-50 p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Utilisateurs</h1>
            <p className="text-gray-500 mt-1">
              {canManage ? "Gérez les comptes du CNIPE" : "Consultez les comptes de votre agence"}
            </p>
          </div>
          {canManage && (
            <button
              onClick={() => { setModalUser(null); setShowModal(true); }}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium shadow-sm transition"
            >
              <Plus size={18} /> Nouvel utilisateur
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setSkip(0); }}
              placeholder="Rechercher par nom ou email..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
          <select
            value={role}
            onChange={(e) => { setRole(e.target.value); setSkip(0); }}
            className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value="">Tous les rôles</option>
            <option value="admin">Administrateur</option>
            <option value="responsable">Responsable</option>
            <option value="formateur">Formateur</option>
            <option value="apprenant">Apprenant</option>
          </select>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {isLoading ? (
            <div className="p-10 text-center text-gray-400">Chargement...</div>
          ) : data?.items.length === 0 ? (
            <div className="p-10 text-center text-gray-400">Aucun utilisateur trouvé.</div>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-gray-500 text-sm uppercase tracking-wide">
                <tr>
                  <th className="px-6 py-3">Utilisateur</th>
                  <th className="px-6 py-3">Rôle</th>
                  <th className="px-6 py-3">Statut</th>
                  {canManage && <th className="px-6 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data?.items.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                        <UserRound size={18} />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{u.full_name}</div>
                        <div className="text-sm text-gray-500">{u.email}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${ROLE_STYLES[u.role]}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${u.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                        {u.is_active ? "Actif" : "Désactivé"}
                      </span>
                    </td>
                    {canManage && (
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => { setModalUser(u); setShowModal(true); }}
                            className="p-2 rounded-lg hover:bg-blue-50 text-blue-600 transition"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            onClick={() => deleteUser.mutate(u.id)}
                            className="p-2 rounded-lg hover:bg-red-50 text-red-600 transition"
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
                className={`w-9 h-9 rounded-lg font-medium transition ${
                  currentPage === i + 1 ? "bg-blue-600 text-white" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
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
    </div>
  );
}