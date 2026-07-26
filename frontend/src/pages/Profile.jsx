import { useState } from "react";
import { useAuthStore } from "../store/authStore";
import PageHeader from "../components/PageHeader";
import api from "../services/api";

const ROLE_LABELS = {
  admin: "Administrateur", responsable: "Responsable d'agence",
  formateur: "Formateur", apprenant: "Apprenant",
};

export default function Profile() {
  const user = useAuthStore((state) => state.user);
  const setAuth = useAuthStore((state) => state.setAuth);
  const accessToken = useAuthStore((state) => state.accessToken);
  const refreshToken = useAuthStore((state) => state.refreshToken);

  const [fullName, setFullName] = useState(user?.full_name || "");
  const [savingName, setSavingName] = useState(false);
  const [nameMsg, setNameMsg] = useState(null);

  const [oldPwd, setOldPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [savingPwd, setSavingPwd] = useState(false);
  const [pwdMsg, setPwdMsg] = useState(null);

  const saveName = async (e) => {
    e.preventDefault();
    setSavingName(true);
    setNameMsg(null);
    try {
      const { data: updatedUser } = await api.patch("/api/v1/auth/me", { full_name: fullName });
      setAuth(updatedUser, accessToken, refreshToken);
      setNameMsg({ type: "success", text: "Nom mis à jour !" });
    } catch (err) {
      setNameMsg({ type: "error", text: err.response?.data?.detail || "Erreur." });
    } finally {
      setSavingName(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setSavingPwd(true);
    setPwdMsg(null);
    try {
      await api.patch("/api/v1/auth/me/password", {
        ancien_mot_de_passe: oldPwd, nouveau_mot_de_passe: newPwd,
      });
      setOldPwd(""); setNewPwd("");
      setPwdMsg({ type: "success", text: "Mot de passe mis à jour !" });
    } catch (err) {
      setPwdMsg({ type: "error", text: err.response?.data?.detail || "Erreur." });
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-5">
      <PageHeader
        title="⚙️ Mon profil"
        subtitle={user?.email ? `${user.email} · ${ROLE_LABELS[user?.role] || user?.role}` : ""}
        backTo="/dashboard"
        backLabel="Tableau de bord"
      />
      <div className="bg-white rounded-2xl p-7 border border-slate-100">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-green to-sky rounded-full flex items-center justify-center text-3xl">
            🦊
          </div>
          <div>
            <div className="font-extrabold text-xl text-ink">{user?.full_name}</div>
            <div className="text-ink-soft text-sm">{ROLE_LABELS[user?.role] || user?.role}</div>
          </div>
        </div>

        <form onSubmit={saveName} className="space-y-3">
          <div>
            <label className="block text-xs font-extrabold text-ink-soft mb-1.5">Nom complet</label>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-2.5 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-extrabold text-ink-soft mb-1.5">Email</label>
            <div className="bg-slate-50 rounded-xl px-4 py-2.5 text-sm text-ink-faint">{user?.email}</div>
            <p className="text-xs text-ink-faint mt-1">L'email ne peut pas être modifié pour le moment.</p>
          </div>
          {nameMsg && (
            <p className={`text-sm ${nameMsg.type === "success" ? "text-green-dark" : "text-red"}`}>{nameMsg.text}</p>
          )}
          <button
            type="submit"
            disabled={savingName}
            className="bg-sky text-white rounded-xl px-5 py-2.5 font-bold text-sm disabled:opacity-50"
          >
            {savingName ? "Enregistrement..." : "Enregistrer"}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl p-7 border border-slate-100">
        <h3 className="font-extrabold text-ink mb-4">🔒 Changer de mot de passe</h3>
        <form onSubmit={savePassword} className="space-y-3">
          <div>
            <label className="block text-xs font-extrabold text-ink-soft mb-1.5">Mot de passe actuel</label>
            <input
              type="password"
              value={oldPwd}
              onChange={(e) => setOldPwd(e.target.value)}
              className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-2.5 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-extrabold text-ink-soft mb-1.5">Nouveau mot de passe</label>
            <input
              type="password"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              placeholder="8 caractères minimum"
              className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-2.5 text-sm outline-none"
            />
          </div>
          {pwdMsg && (
            <p className={`text-sm ${pwdMsg.type === "success" ? "text-green-dark" : "text-red"}`}>{pwdMsg.text}</p>
          )}
          <button
            type="submit"
            disabled={savingPwd || !oldPwd || !newPwd}
            className="bg-ink text-white rounded-xl px-5 py-2.5 font-bold text-sm disabled:opacity-50"
          >
            {savingPwd ? "Enregistrement..." : "Changer le mot de passe"}
          </button>
        </form>
      </div>
    </div>
  );
}