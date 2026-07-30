import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Save, Trash2 } from "lucide-react";
import { useAuthStore } from "../../../store/authStore";
import api from "../../../services/api";
import { Message } from "./CommonProfile";

export default function SecurityCard() {
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);
  const [oldPwd, setOldPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [savingPwd, setSavingPwd] = useState(false);
  const [pwdMsg, setPwdMsg] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const savePassword = async (e) => {
    e.preventDefault();
    setSavingPwd(true);
    setPwdMsg(null);
    try {
      await api.patch("/api/v1/auth/me/password", {
        ancien_mot_de_passe: oldPwd,
        nouveau_mot_de_passe: newPwd,
      });
      setOldPwd("");
      setNewPwd("");
      setPwdMsg({ type: "success", text: "Mot de passe mis a jour." });
    } catch (err) {
      setPwdMsg({ type: "error", text: err.response?.data?.detail || "Impossible de changer le mot de passe." });
    } finally {
      setSavingPwd(false);
    }
  };

  const deleteAccount = async () => {
    setDeleting(true);
    try {
      await api.delete("/api/v1/auth/me");
      logout();
      navigate("/login", { replace: true });
    } catch (err) {
      setPwdMsg({ type: "error", text: err.response?.data?.detail || "Impossible de supprimer le compte." });
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <>
      <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-black text-ink">Securite</h3>
            <p className="text-sm font-semibold text-ink-soft">Mot de passe et actions sensibles du compte.</p>
          </div>
          <Lock className="text-orange" size={24} />
        </div>

        <form onSubmit={savePassword} className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
          <label className="space-y-1.5">
            <span className="text-xs font-extrabold text-ink-soft">Mot de passe actuel</span>
            <input
              type="password"
              value={oldPwd}
              onChange={(e) => setOldPwd(e.target.value)}
              className="w-full rounded-2xl border-2 border-slate-200 px-4 py-3 text-sm font-bold outline-none transition focus:border-sky"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-extrabold text-ink-soft">Nouveau mot de passe</span>
            <input
              type="password"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              placeholder="8 caracteres minimum"
              className="w-full rounded-2xl border-2 border-slate-200 px-4 py-3 text-sm font-bold outline-none transition focus:border-sky"
            />
          </label>
          <button
            type="submit"
            disabled={savingPwd || !oldPwd || !newPwd}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-extrabold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={18} />
            {savingPwd ? "..." : "Changer"}
          </button>
        </form>
        <div className="mt-4 space-y-4">
          <Message value={pwdMsg} />
          <div className="flex flex-col gap-3 rounded-2xl border border-red/15 bg-red/5 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-black text-red">Supprimer le compte</p>
              <p className="text-sm font-semibold text-ink-soft">Le compte sera desactive et la session fermee.</p>
            </div>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-red px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-red/90"
            >
              <Trash2 size={17} />
              Supprimer
            </button>
          </div>
        </div>
      </section>

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red/10 text-red">
              <Trash2 size={24} />
            </div>
            <h3 className="text-xl font-black text-ink">Confirmer la suppression</h3>
            <p className="mt-2 text-sm font-semibold text-ink-soft">
              Cette action desactive ton compte et te deconnecte immediatement.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-extrabold text-ink transition hover:bg-slate-50"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={deleteAccount}
                disabled={deleting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-red/90 disabled:opacity-50"
              >
                <Trash2 size={17} />
                {deleting ? "Suppression..." : "Supprimer mon compte"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
