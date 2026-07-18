import { useAuthStore } from "../store/authStore";

const ROLE_LABELS = {
  admin: "Administrateur",
  responsable: "Responsable d'agence",
  formateur: "Formateur",
  apprenant: "Apprenant",
};

export default function Profile() {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="max-w-2xl">
      <div className="bg-white rounded-2xl p-7 shadow-sm">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-green to-sky rounded-full flex items-center justify-center text-3xl">
            🦊
          </div>
          <div>
            <div className="font-extrabold text-xl text-ink">{user?.full_name}</div>
            <div className="text-ink-soft text-sm">{ROLE_LABELS[user?.role] || user?.role}</div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-extrabold text-ink-soft mb-1.5">Email</label>
            <div className="bg-slate-50 rounded-xl px-4 py-3 text-sm text-ink">{user?.email}</div>
          </div>
          <div>
            <label className="block text-xs font-extrabold text-ink-soft mb-1.5">Rôle</label>
            <div className="bg-slate-50 rounded-xl px-4 py-3 text-sm text-ink">{ROLE_LABELS[user?.role] || user?.role}</div>
          </div>
        </div>

        <div className="mt-6 bg-amber/10 border border-amber/25 rounded-xl p-4 text-sm text-ink-soft">
          ✏️ La modification du profil (nom, mot de passe) n'est pas encore branchée : la route backend actuelle
          (<code className="font-mono text-xs">PATCH /users/{"{id}"}</code>) est réservée aux admins, pas à l'auto-modification.
          Il faudrait ajouter un endpoint dédié <code className="font-mono text-xs">PATCH /auth/me</code> pour permettre à chacun
          de modifier son propre profil en sécurité. Dis-moi si tu veux qu'on l'ajoute maintenant.
        </div>
      </div>
    </div>
  );
}